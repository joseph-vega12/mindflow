import React, { FC, useContext, useRef } from 'react';

import {
  Divider as ChakraDivider,
  Flex as ChakraFlex,
  FormControl as ChakraFormControl,
  FormLabel as ChakraFormLabel,
  Heading as ChakraHeading,
  Modal as ChakraModal,
  ModalBody as ChakraModalBody,
  ModalContent as ChakraModalContent,
  ModalFooter as ChakraModalFooter,
  ModalHeader as ChakraModalHeader,
  ModalOverlay as ChakraModalOverlay,
  Button as ChakraButton,
  Popover as ChakraPopover,
  PopoverArrow as ChakraPopoverArrow,
  PopoverBody as ChakraPopoverBody,
  PopoverContent as ChakraPopoverContent,
  PopoverTrigger as ChakraPopoverTrigger,
  Progress as ChakraProgress,
  Slider as ChakraSlider,
  SliderFilledTrack as ChakraSliderFilledTrack,
  SliderThumb as ChakraSliderThumb,
  SliderTrack as ChakraSliderTrack,
  SimpleGrid as ChakraSimpleGrid,
  Switch as ChakraSwitch,
  Text as ChakraText,
  useBreakpointValue
} from '@chakra-ui/react';

import { MdVolumeDown, MdVolumeOff, MdVolumeUp } from 'react-icons/md';

import { BineuralBeatsContext } from 'lib/providers';
import { secondsParser } from 'lib/utils';

import { Icon, Slider, Table } from 'components/common';

interface BineuralBeatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onMediaSelected: (mediaid: string) => void;
}

export const BineuralBeatsModal: FC<BineuralBeatsModalProps> = ({
  isOpen,
  onClose,
  onMediaSelected
}) => {
  const {
    playlist,
    audio,
    volume,
    duration,
    setVolume,
    currentAudio,
    isPlaying,
    isPlaylistLoading,
    onToggleAudio
  } = useContext(BineuralBeatsContext);

  const audios = playlist?.playlist ?? [];

  // Focus the dialog itself on open (keeps Esc and the focus trap working) rather than the close button,
  // which would otherwise show a focus ring as soon as the popup opens.
  const contentRef = useRef<HTMLElement>(null);

  // Same table as desktop at every size; only the columns adapt.
  //  - phones (< md): Title (with the description under it) + Duration
  //  - tablets (md–lg): all three columns, text wraps instead of being cut off
  //  - desktop (lg+): unchanged
  const layout = useBreakpointValue<'phone' | 'tablet' | 'desktop'>(
    { base: 'phone', md: 'tablet', lg: 'desktop' },
    { ssr: false }
  ) ?? 'desktop';
  const isCompact = layout !== 'desktop';

  const selectTrack = (mediaid: string) => {
    if (mediaid === currentAudio?.mediaid) {
      return onToggleAudio();
    }

    return onMediaSelected(mediaid);
  };

  const titleColumn = {
    Header: 'Title',
    width: layout === 'phone' ? 'auto' : '30%',
    allowWrap: isCompact,
    accessor: (row: any) => {
      const isCurrentAudio = row.mediaid === currentAudio?.mediaid;

      const playIcon = (
        <Icon
          mr={2}
          flexShrink={0}
          color={isCurrentAudio ? 'blue.500' : undefined}
          onClick={isCompact ? undefined : () => selectTrack(row.mediaid)}
          name={isCurrentAudio && isPlaying ? 'pause' : 'play_circle_outline'}
        />
      );

      const title = (
        <ChakraText
          isTruncated={!isCompact}
          noOfLines={isCompact ? 2 : undefined}
          minW={0}
          color={isCurrentAudio ? 'blue.600' : undefined}
          fontWeight={isCurrentAudio ? '500' : undefined}
          fontSize={{ base: 'sm', md: 'md', lg: 'inherit' }}
        >
          {row.title}
        </ChakraText>
      );

      if (!isCompact) {
        return (
          <ChakraFlex>
            {playIcon}
            {title}
          </ChakraFlex>
        );
      }

      // Phones/tablets: the play button is centred on the title (one or two lines); on phones the
      // description sits underneath, lined up with the title text.
      return (
        <ChakraFlex direction="column" onClick={() => selectTrack(row.mediaid)}>
          <ChakraFlex alignItems="center">
            {playIcon}
            {title}
          </ChakraFlex>
          {layout === 'phone' && row.description ? (
            <ChakraText fontSize="xs" color="gray.500" noOfLines={2} mt={0.5} pl="calc(1.5rem + 0.5rem)">
              {row.description}
            </ChakraText>
          ) : null}
        </ChakraFlex>
      );
    }
  };

  const descriptionColumn = {
    Header: 'Description',
    width: '40%',
    allowWrap: isCompact,
    accessor: (row: any) => {
      return (
        <ChakraText whiteSpace="break-spaces" noOfLines={2} fontSize={{ base: 'sm', lg: 'inherit' }}>
          {row.description}
        </ChakraText>
      );
    }
  };

  const durationColumn = {
    Header: 'Duration',
    width: layout === 'phone' ? '96px' : '30%',
    accessor: (row: any) => <ChakraText fontSize={{ base: 'sm', md: 'md', lg: 'inherit' }}>{row.duration}</ChakraText>
  };

  const tableColumns =
    layout === 'phone' ? [titleColumn, durationColumn] : [titleColumn, descriptionColumn, durationColumn];

  // Highlight the track that is currently playing (all sizes).
  const getRowProps = (row: Record<string, any>) =>
    row.mediaid === currentAudio?.mediaid ? { style: { background: '#EBF8FF' }, 'aria-current': true } : {};

  const prepareTableData = () => {
    if (isPlaylistLoading && !audios?.length) {
      return [];
    }

    return audios.map(({ title, description, duration, mediaid }) => ({
      title,
      mediaid,
      description,
      duration: secondsParser(duration)
    }));
  };

  const data = prepareTableData();

  return (
    <ChakraModal
      blockScrollOnMount={false}
      isOpen={isOpen}
      isCentered
      onClose={onClose}
      size="5xl"
      scrollBehavior={isCompact ? 'inside' : 'outside'}
      initialFocusRef={contentRef}
    >
      <ChakraModalOverlay />
      {/* Below lg: 16px side gutters and capped height so the track list scrolls inside the popup. */}
      <ChakraModalContent
        ref={contentRef}
        paddingX={{ base: 0, lg: 'xl' }}
        borderRadius="lg"
        mx={{ base: 4, lg: 'auto' }}
        w={{ base: 'calc(100% - 2rem)', lg: '100%' }}
        maxH={{ base: 'calc(100dvh - 2rem)', lg: 'none' }}
      >
        <ChakraModalHeader paddingTop={{ base: 'md', lg: 'xl' }} paddingBottom={{ base: 0, lg: 4 }}>
          <ChakraFlex
            marginBottom={{ base: 'md', lg: 'lg' }}
            justifyContent="space-between"
            alignItems="center"
            gap={3}
          >
            <ChakraFlex display="flex" alignItems="center" minW={0}>
              <Icon name="library-music" size="sm" mr={3} color="blue.500" flexShrink={0} />
              <ChakraHeading fontSize={{ base: 'xl', md: '2xl' }} color="blue.500">
                Resonant Mindful Audio
              </ChakraHeading>
            </ChakraFlex>
            <ChakraFlex
              as="button"
              type="button"
              aria-label="Close"
              onClick={onClose}
              flexShrink={0}
              align="center"
              justify="center"
              boxSize={{ base: '36px', lg: 'auto' }}
              mr={{ base: -2, lg: 0 }}
            >
              <Icon name="small-close" cursor="pointer" color="gray.500" />
            </ChakraFlex>
          </ChakraFlex>
          <ChakraDivider borderColor="gray.500" />
        </ChakraModalHeader>
        <ChakraModalBody pt={{ base: 'md', lg: 2 }}>
          <ChakraSimpleGrid columns={2} mb={{ base: 3, lg: 4 }} alignItems="center">
            <ChakraFlex>
              <ChakraHeading fontSize={{ base: 'lg', md: 'xl' }} textStyle="title-with-border-bottom">
                Track List
              </ChakraHeading>
            </ChakraFlex>
            <ChakraFormControl display="flex" alignItems="center">
              <ChakraFormLabel htmlFor="auto-play" mb="0" fontSize="sm" ml="auto" mr={2}>
                Autoplay
              </ChakraFormLabel>
              <ChakraSwitch id="auto-play" size="sm" />
            </ChakraFormControl>
          </ChakraSimpleGrid>
          <Table data={data} columns={tableColumns} getRowProps={getRowProps} />
        </ChakraModalBody>
        {/* Below md the now-playing bar and volume stack; from md they sit side by side as on desktop. */}
        <ChakraModalFooter
          gridGap="md"
          paddingTop={{ base: 'md', lg: 'xl' }}
          paddingBottom={{ base: 'lg', lg: 'xxl' }}
          justifyContent="space-between"
          flexDirection={{ base: 'column', md: 'row' }}
          alignItems={{ base: 'stretch', md: 'flex-start' }}
          borderTopWidth={{ base: '1px', lg: 0 }}
          borderColor="gray.200"
        >
          <ChakraFlex width="100%" flexDirection="column">
            <ChakraFlex alignItems="center" gap={2} mb={{ base: 1, md: 2 }}>
              <ChakraText
                flex="1"
                minW={0}
                color="gray.600"
                fontWeight="bold"
                fontSize={{ base: 'sm', md: 'md' }}
                noOfLines={{ base: 1, lg: undefined }}
              >
                {currentAudio?.title ?? 'No audio being played'}
              </ChakraText>
              {layout === 'phone' ? <PhoneVolumeControl volume={volume} setVolume={setVolume} /> : null}
            </ChakraFlex>
            <ChakraFlex alignItems="center">
              <ChakraProgress
                min={0}
                width={{ base: 'auto', lg: '80%' }}
                flex={{ base: '1', lg: 'initial' }}
                size="sm"
                color="red"
                borderRadius="md"
                max={audio?.duration}
                value={audio?.currentTime}
              />
              <ChakraText
                width={{ base: 'auto', lg: '20%' }}
                flexShrink={0}
                whiteSpace="nowrap"
                pl={2}
                fontSize="sm"
                fontWeight="light"
                m={0}
              >
                {secondsParser(duration)}
              </ChakraText>
            </ChakraFlex>
          </ChakraFlex>
          {/* Phones use the compact volume button next to the track name instead of this slider. */}
          <ChakraFlex width="100%" flexDirection="column" display={{ base: 'none', md: 'flex' }}>
            <ChakraText color="gray.600" fontWeight="bold" fontSize={{ base: 'sm', md: 'md' }} mb={2}>
              Volume
            </ChakraText>
            <Slider
              min={0}
              max={100}
              value={Math.round(volume * 100)}
              step={5}
              onChange={(newVol) => setVolume(newVol / 100)}
            />
          </ChakraFlex>
        </ChakraModalFooter>
      </ChakraModalContent>
    </ChakraModal>
  );
};

/**
 * Phones: a speaker button showing the current level; tapping it opens a small vertical slider with a mute toggle,
 * instead of a full-width horizontal slider.
 */
const PhoneVolumeControl: FC<{ volume: number; setVolume: (volume: number) => void }> = ({ volume, setVolume }) => {
  const percent = Math.round((volume ?? 0) * 100);
  const lastAudibleVolume = useRef(percent > 0 ? percent : 50);

  if (percent > 0) {
    lastAudibleVolume.current = percent;
  }

  const VolumeIcon = percent === 0 ? MdVolumeOff : percent < 50 ? MdVolumeDown : MdVolumeUp;
  const toggleMute = () => setVolume(percent === 0 ? lastAudibleVolume.current / 100 : 0);

  return (
    <ChakraPopover placement="top-end" isLazy>
      <ChakraPopoverTrigger>
        <ChakraButton
          size="sm"
          variant="outline"
          colorScheme="blue"
          flexShrink={0}
          leftIcon={<VolumeIcon size={18} />}
          aria-label={`Volume ${percent}%`}
          fontSize="sm"
          px={2}
        >
          {percent}%
        </ChakraButton>
      </ChakraPopoverTrigger>
      <ChakraPopoverContent w="64px" _focus={{ boxShadow: 'md' }} boxShadow="md">
        <ChakraPopoverArrow />
        <ChakraPopoverBody px={0} py={3}>
          <ChakraFlex direction="column" alignItems="center" gap={3}>
            <ChakraText fontSize="xs" fontWeight="600" color="gray.600">
              {percent}%
            </ChakraText>
            <ChakraSlider
              aria-label="Volume"
              orientation="vertical"
              min={0}
              max={100}
              step={5}
              value={percent}
              onChange={(value) => setVolume(value / 100)}
              minH="140px"
            >
              <ChakraSliderTrack w="6px" borderRadius="full">
                <ChakraSliderFilledTrack bg="blue.500" />
              </ChakraSliderTrack>
              <ChakraSliderThumb boxSize={5} borderWidth="2px" borderColor="blue.500" />
            </ChakraSlider>
            <ChakraButton
              size="sm"
              variant="ghost"
              colorScheme="blue"
              onClick={toggleMute}
              aria-label={percent === 0 ? 'Unmute' : 'Mute'}
              px={0}
              minW="36px"
            >
              {percent === 0 ? <MdVolumeUp size={20} /> : <MdVolumeOff size={20} />}
            </ChakraButton>
          </ChakraFlex>
        </ChakraPopoverBody>
      </ChakraPopoverContent>
    </ChakraPopover>
  );
};
