import React, { FC, useContext } from 'react';

import { Flex as ChakraFlex, Spinner as ChakraSpinner, Text as ChakraText, useDisclosure } from '@chakra-ui/react';
import { motion } from 'framer-motion';

import { BineuralBeatsContext } from 'lib/providers';

import { Icon } from 'components/common';

import { BineuralBeatsModal } from './BineuralBeatsModal';

export const BineuralBeatsPlayer: FC = () => {
  const {
    onSelectedAudio,
    onToggleAudio,
    currentAudio,
    isPlaying,
    audioIsLoading,
    onNextAudio,
    onPreviousAudio
  } = useContext(BineuralBeatsContext);

  const { isOpen, onClose, onOpen } = useDisclosure();

  return (
    <>
      <ChakraFlex
        width="100%"
        maxW="100%"
        minW={0}
        gridGap={{ base: 1, sm: 'sm' }}
        justifyContent="space-between"
        alignItems="center"
        overflow="hidden"
      >
        <ChakraFlex width="fit-content" flexShrink={0}>
          <Icon name="library-music" cursor="pointer" onClick={onOpen} boxSize={{ base: '18px', md: '1em' }} />
        </ChakraFlex>
        <ChakraFlex flex="1" minW={{ base: '48px', sm: '72px', md: '80px' }} maxW="100%" overflow="hidden" position="relative">
          <motion.div
            style={{ maxWidth: '100%', overflow: 'hidden' }}
            animate={{
              translateX: ['30%', '0%', '-100%'],
              opacity: [0, 1, 0.2]
            }}
            transition={{
              duration: 8,
              repeat: Infinity
            }}
          >
            <ChakraText fontSize={{ base: 'xs', sm: 'sm', md: 'md' }} isTruncated>
              {currentAudio?.title}
            </ChakraText>
          </motion.div>
        </ChakraFlex>
        <ChakraFlex width="fit-content" flexShrink={0} alignItems="center" gridGap={{ base: '2px', sm: 0 }}>
          <Icon
            name="previous-track"
            color="gray.300"
            onClick={onPreviousAudio}
            cursor="pointer"
            boxSize={{ base: '16px', md: '1em' }}
          />
          {audioIsLoading ? (
            <ChakraSpinner boxSize={{ base: '14px', md: '15px' }} color="gray.300" />
          ) : (
            <Icon
              color="gray.300"
              cursor="pointer"
              name={isPlaying ? 'pause' : 'play_circle_outline'}
              onClick={onToggleAudio}
              boxSize={{ base: '18px', md: '1em' }}
            />
          )}
          <Icon
            name="next-track"
            color="gray.300"
            cursor="pointer"
            onClick={onNextAudio}
            boxSize={{ base: '16px', md: '1em' }}
          />
        </ChakraFlex>
      </ChakraFlex>
      <BineuralBeatsModal isOpen={isOpen} onClose={onClose} onMediaSelected={onSelectedAudio} />
    </>
  );
};
