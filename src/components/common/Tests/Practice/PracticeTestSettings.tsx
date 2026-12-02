import React, { FC, useEffect, useState } from 'react';

import {
  Box,
  Button as ChakraButton,
  Divider as ChakraDivider,
  Flex as ChakraFlex,
  FormLabel as ChakraFormLabel,
  Heading as ChakraHeading,
  NumberDecrementStepper as ChakraNumberDecrementStepper,
  NumberIncrementStepper as ChakraNumberIncrementStepper,
  NumberInput as ChakraNumberInput,
  NumberInputField as ChakraNumberInputField,
  NumberInputStepper as ChakraNumberInputStepper,
  Radio as ChakraRadio,
  RadioGroup as ChakraRadioGroup,
  Select as ChakraSelect,
  SimpleGrid,
  Stack as ChakraStack,
  Text as ChakraText
} from '@chakra-ui/react';

import { Icon } from 'components/common/Icon';
import { InfoDescription, Slider } from 'components/common';
import { Loading } from 'components/common/Loading';

import { useAudio } from 'lib/customHooks';

import { EssayDocumentWithId } from 'types';
import { PracticeExplanation } from './PracticeExplanation';
import { PracticeTestConfig } from './index';

interface PracticeTestSettingsProps {
  isLoading?: boolean;
  essay?: EssayDocumentWithId;
  onStart: (args: PracticeTestConfig) => void;
}

export const PracticeTestSettings: FC<PracticeTestSettingsProps> = ({ essay, isLoading, onStart }) => {
  const [fontFamily, setFontFamily] = useState<string>('Roboto');
  const [fontSize, setFontSize] = useState<number>(18);
  const [numberOfRounds, setNumberOfRounds] = useState<PracticeTestConfig['numberOfRounds']>(5);
  const [practiceType, setPracticeType] = useState<PracticeTestConfig['practiceType']>('regular');

  const [hopping, setHopping] = useState<PracticeTestConfig['hopping']>('wide');
  const [numberOfColumns, setNumberofColumns] = useState<PracticeTestConfig['numberOfColumns']>(1);
  const [targetLines, setTargetLines] = useState<PracticeTestConfig['targetLines']>(5);

  const [soundUrl, setSoundUrl] = useState<string>(
    'https://firebasestorage.googleapis.com/v0/b/mindflow-1e15b.appspot.com/o/audios%2Falarm.wav?alt=media&token=f3bc7be7-4289-4fb5-9741-22cbf26a67f2'
  );
  const [, { onToggleAudio, setSource, audioIsLoading }] = useAudio();

  useEffect(() => {
    setSource(soundUrl, false);
  }, [soundUrl]);
  useEffect(() => {
    setNumberofColumns(1);
  }, [hopping]);

  const soundOptions = [
    {
      url:
        'https://firebasestorage.googleapis.com/v0/b/mindflow-1e15b.appspot.com/o/audios%2Falarm.wav?alt=media&token=f3bc7be7-4289-4fb5-9741-22cbf26a67f2',
      name: 'Alarm'
    },
    {
      url:
        'https://firebasestorage.googleapis.com/v0/b/mindflow-1e15b.appspot.com/o/audios%2Farcade.wav?alt=media&token=ad4c9ff7-3c84-4549-b00f-2fbdc2fa3c8b',
      name: 'Arcade'
    },
    {
      url:
        'https://firebasestorage.googleapis.com/v0/b/mindflow-1e15b.appspot.com/o/audios%2Fbird.wav?alt=media&token=9773a1f6-135d-4e72-ab36-684deabfc02e',
      name: 'Bird'
    },
    {
      url:
        'https://firebasestorage.googleapis.com/v0/b/mindflow-1e15b.appspot.com/o/audios%2Fdog.wav?alt=media&token=10ea50aa-f90e-4f5e-8638-d1514ca016e5',
      name: 'Dog Bark'
    },
    {
      url:
        'https://firebasestorage.googleapis.com/v0/b/mindflow-1e15b.appspot.com/o/audios%2Flion.wav?alt=media&token=761d6f7c-97c0-4874-8c4a-be4c5eda545d',
      name: 'Lion'
    },
    {
      url:
        'https://firebasestorage.googleapis.com/v0/b/mindflow-1e15b.appspot.com/o/audios%2Fretro-game.wav?alt=media&token=c0a64025-623d-41ec-be4e-6d84e4061cc5',
      name: 'Retro game'
    },
    {
      url:
        'https://firebasestorage.googleapis.com/v0/b/mindflow-1e15b.appspot.com/o/audios%2Ftropical-bird.wav?alt=media&token=e320146f-f442-4b49-ab7f-5726672fe664',
      name: 'Tropical bird'
    }
  ];

  const fieldLabelProps = {
    fontSize: { base: 'sm', md: 'md' } as const,
    mb: { base: 1, md: 2 } as const
  };

  return (
    <ChakraFlex height="100%" flexDirection="column" w="100%" minW={0}>
      <ChakraFlex
        justifyContent="space-between"
        alignItems="flex-start"
        flexDirection="row"
        gridGap={2}
        minW={0}
      >
        <ChakraFlex flexDirection="column" maxWidth={{ base: '75%', md: '40%' }} minW={0} flex="1">
          <InfoDescription marginBottom="sm" label="Essay title" isLoading={isLoading} description={essay?.name} />
          <ChakraFlex flexWrap="wrap" gridGap={{ base: 2, md: 0 }}>
            <InfoDescription
              marginRight="md"
              label="Number of words"
              isLoading={isLoading}
              description={essay?.totalOfSentences}
            />
            <InfoDescription label="Level" description={essay?.difficult} isLoading={isLoading} />
          </ChakraFlex>
        </ChakraFlex>
        <Box flexShrink={0}>
          <PracticeExplanation />
        </Box>
      </ChakraFlex>

      <ChakraDivider marginY={{ base: 'md', md: 'lg' }} borderColor="gray.400" />

      <ChakraFlex flexDirection="column" minW={0}>
        <ChakraHeading marginBottom="md" textStyle="title-with-border-bottom" fontSize="md">
          Essay Settings
        </ChakraHeading>
        <ChakraFlex flexDirection="column" width={{ base: '100%', lg: '80%' }} minW={0} gridGap={{ base: 3, md: 0 }}>
          <SimpleGrid
            columns={{ base: 1, md: 2 }}
            spacing={{ base: 3, md: 6 }}
            marginBottom={{ base: 0, md: 'md' }}
            w="100%"
            minW={0}
          >
            <ChakraFlex flexDirection="column" minW={0} maxW="100%">
              <ChakraFormLabel {...fieldLabelProps} mb={{ base: 3, md: 5 }}>
                Number of rounds
              </ChakraFormLabel>
              <Box
                w={{ base: '92%', md: '100%' }}
                maxW="100%"
                minW={0}
                mx={{ base: 'auto', md: 0 }}
                pb={6}
                overflow="visible"
                sx={{
                  '.input-range': { width: '100%', margin: 0 },
                  '.input-range__label--min, .input-range__label--max': {
                    display: 'none'
                  },
                  '@media screen and (min-width: 48em)': {
                    '.input-range__label--min, .input-range__label--max': {
                      display: 'block'
                    }
                  }
                }}
              >
                <Slider
                  min={5}
                  max={20}
                  step={5}
                  value={numberOfRounds}
                  // @ts-ignore
                  onChange={setNumberOfRounds}
                />
              </Box>
            </ChakraFlex>
            <ChakraFlex flexDirection="column" minW={0} maxW="100%">
              <ChakraFormLabel {...fieldLabelProps}>Round Duration</ChakraFormLabel>
              <ChakraRadioGroup
                value={practiceType}
                // @ts-ignore
                onChange={(val) => setPracticeType(val)}
              >
                <ChakraStack spacing={{ base: 2, md: 3 }} direction={{ base: 'row', md: 'row' }} flexWrap="wrap">
                  <ChakraRadio value="regular" size="sm">
                    1 minute
                  </ChakraRadio>
                  <ChakraRadio value="oneTwenty" size="sm">
                    <Box as="span" display={{ base: 'inline', md: 'none' }}>
                      1 min 20 sec
                    </Box>
                    <Box as="span" display={{ base: 'none', md: 'inline' }}>
                      1 minute 20 seconds
                    </Box>
                  </ChakraRadio>
                </ChakraStack>
              </ChakraRadioGroup>
            </ChakraFlex>
          </SimpleGrid>

          {/* Font Family | Font Size */}
          <ChakraFlex marginBottom={{ base: 0, md: 'md' }} flexDirection="row" minW={0}>
            <ChakraFlex marginRight={{ base: 2, md: 'lg' }} flex="1" flexDirection="column" minW={0}>
              <ChakraFormLabel {...fieldLabelProps}>Font Family</ChakraFormLabel>
              <ChakraSelect
                size="sm"
                value={fontFamily}
                disabled={isLoading}
                onChange={(ev) => setFontFamily(ev.target.value)}
              >
                <option value="arial">Arial</option>
                <option value="Roboto">Roboto</option>
                <option value="Montserrat">Montserrat</option>
              </ChakraSelect>
            </ChakraFlex>
            <ChakraFlex flex="1" flexDirection="column" minW={0}>
              <ChakraFormLabel {...fieldLabelProps}>Font Size</ChakraFormLabel>
              <ChakraNumberInput
                size="sm"
                min={13}
                max={40}
                value={fontSize}
                disabled={isLoading}
                onChange={(valueString) => setFontSize(Number(valueString))}
              >
                <ChakraNumberInputField />
                <ChakraNumberInputStepper>
                  <ChakraNumberIncrementStepper />
                  <ChakraNumberDecrementStepper />
                </ChakraNumberInputStepper>
              </ChakraNumberInput>
            </ChakraFlex>
          </ChakraFlex>

          {/* Target Lines | Columns */}
          <ChakraFlex
            marginBottom={{ base: 0, md: 'md' }}
            alignItems="flex-start"
            flexDirection="row"
            minW={0}
          >
            <ChakraFlex flex="1" flexDirection="column" mr={{ base: 2, md: 'lg' }} minW={0}>
              <ChakraFormLabel {...fieldLabelProps} whiteSpace="nowrap">
                Target Lines
              </ChakraFormLabel>
              <ChakraSelect
                size="sm"
                value={targetLines}
                disabled={isLoading}
                onChange={(ev) => setTargetLines(Number(ev.target.value) as PracticeTestConfig['targetLines'])}
              >
                <option value="5">5</option>
                <option value="10">10</option>
                <option value="15">15</option>
              </ChakraSelect>
            </ChakraFlex>

            <ChakraFlex flex="1" flexDirection="column" minW={0}>
              <ChakraFormLabel {...fieldLabelProps}>Columns</ChakraFormLabel>
              <ChakraSelect
                size="sm"
                disabled={isLoading}
                value={numberOfColumns}
                // @ts-ignore
                onChange={(ev) => setNumberofColumns(Number(ev.target.value))}
              >
                <option value={1}>One</option>
                <option value={2}>Two</option>
                {hopping === 'wide' && <option value={3}>Three</option>}
              </ChakraSelect>
            </ChakraFlex>
          </ChakraFlex>

          {/* Width | Sound */}
          <ChakraFlex alignItems="flex-end" flexDirection="row" minW={0} gridGap={{ base: 2, md: 0 }}>
            <ChakraFlex marginRight={{ base: 0, md: 'md' }} flex="1" flexDirection="column" minW={0}>
              <ChakraFormLabel {...fieldLabelProps} mb={1}>
                Width of column
              </ChakraFormLabel>
              <ChakraRadioGroup
                value={hopping}
                // @ts-ignore
                onChange={(val) => setHopping(val)}
              >
                <ChakraStack spacing={{ base: 2, md: 3 }} direction="row">
                  <ChakraRadio value="wide" size="sm">
                    Wide
                  </ChakraRadio>
                  <ChakraRadio value="narrow" size="sm">
                    Narrow
                  </ChakraRadio>
                </ChakraStack>
              </ChakraRadioGroup>
            </ChakraFlex>

            <ChakraFlex flex="1" alignItems="flex-end" minW={0}>
              <ChakraFlex flex="1" flexDirection="column" minW={0}>
                <ChakraFormLabel {...fieldLabelProps}>Sound</ChakraFormLabel>
                <ChakraSelect
                  size="sm"
                  disabled={isLoading}
                  value={soundUrl}
                  // @ts-ignore
                  onChange={(ev) => setSoundUrl(ev.target.value)}
                >
                  {soundOptions.map(({ url, name }) => (
                    <option key={url} value={url}>
                      {name}
                    </option>
                  ))}
                </ChakraSelect>
              </ChakraFlex>

              <Loading isLoading={audioIsLoading}>
                <Icon name="play-circle" ml="sm" mb="xs" cursor="pointer" onClick={() => onToggleAudio()} />
              </Loading>
            </ChakraFlex>
          </ChakraFlex>
        </ChakraFlex>
      </ChakraFlex>

      <ChakraFlex marginY={{ base: 'md', md: 'lg' }} alignItems="center" minW={0}>
        <ChakraButton
          size="sm"
          paddingX="lg"
          marginRight="xl"
          colorScheme="blue"
          flexShrink={0}
          onClick={() =>
            onStart({
              fontFamily,
              fontSize,
              practiceType,
              numberOfRounds,
              hopping,
              numberOfColumns,
              targetLines,
              soundUrl
            })
          }
        >
          Start
        </ChakraButton>
        <ChakraDivider borderColor="gray.400" />
      </ChakraFlex>

      <ChakraFlex flexDirection="column" alignItems="center" minW={0} w="100%">
        <ChakraHeading textStyle="title-with-border-bottom" fontSize="md" my="smm" mb="lg" textAlign="center">
          Sample text
        </ChakraHeading>
        <ChakraFlex width={{ base: '100%', md: '80%' }} mx="auto" justifyContent="center" position="relative" minW={0}>
          <Box
            width={{ base: '100%', md: hopping === 'wide' ? '100%' : '60%' }}
            mx="auto"
            position="relative"
            minW={0}
          >
            {numberOfColumns === 2 && (
              <Box position="absolute" top={0} bottom={0} left="50%" width="1px" bg="blue.500" borderRadius="sm" />
            )}

            {numberOfColumns === 3 && (
              <>
                <Box position="absolute" top={0} bottom={0} left="33%" width="2px" bg="blue.500" borderRadius="sm" />
                <Box position="absolute" top={0} bottom={0} left="66%" width="2px" bg="blue.500" borderRadius="sm" />
              </>
            )}
            <ChakraText
              fontFamily={fontFamily}
              fontSize={{ base: Math.min(fontSize, 16), md: fontSize }}
              style={{ textIndent: '30px' }}
              textAlign="justify"
            >
              Sometimes, an admissions or certification test can feel like a “life or death” situation if you have your
              heart set on going to school or being granted the "right" to perform as a professional in your field, such
              as with the medical boards or the BAR exam. You also may have reasonable concerns about taking the a test
              now, particularly if you have not had a lot of time to study, if you have been away from school, tests,
              and academics for a while, or if you just don’t like taking tests. So, what level of stress is
              appropriate?
            </ChakraText>
          </Box>
        </ChakraFlex>
      </ChakraFlex>
    </ChakraFlex>
  );
};
