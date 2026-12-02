import React, { FC, useState } from 'react';

import {
  Box as ChakraBox,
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
  Select as ChakraSelect,
  SimpleGrid,
  Text as ChakraText
} from '@chakra-ui/react';

import { InfoDescription, Slider } from 'components/common';

import { BrainEyeTestConfig } from './index';
import { EssayDocumentWithId } from 'types';

interface BrainEyeTestSettingsProps {
  isLoading?: boolean;
  essay?: EssayDocumentWithId;
  onStart: (args: BrainEyeTestConfig) => void;
}

export const BrainEyeTestSettings: FC<BrainEyeTestSettingsProps> = ({ essay, isLoading = false, onStart }) => {
  const [fontFamily, setFontFamily] = useState<string>('Roboto');
  const [fontSize, setFontSize] = useState<number>(24);
  const [wordSpeed, setWordSpeed] = useState<number>(250);
  const [wordsNumber, setWordsNumber] = useState<number>(2);

  const fieldLabelProps = {
    fontSize: { base: 'sm', md: 'md' } as const,
    whiteSpace: 'nowrap' as const
  };

  return (
    <ChakraFlex height="100%" flexDirection="column" w="100%" minW={0} maxW="100%">
      <ChakraFlex flexDirection="column" minW={0}>
        <ChakraHeading
          marginBottom="md"
          textStyle="title-with-border-bottom"
          fontSize={{ base: 'sm', md: 'md' }}
        >
          Brain Eye Coordination Details
        </ChakraHeading>
        <ChakraFlex flexDirection="column" minW={0}>
          <InfoDescription marginBottom="sm" label="Essay title" description={essay?.name} isLoading={isLoading} />
          <ChakraFlex flexWrap="wrap" gap={{ base: 2, md: 0 }} minW={0}>
            <InfoDescription
              marginRight={{ base: 0, md: 'md' }}
              label="Number of words"
              isLoading={isLoading}
              description={essay?.totalOfSentences}
            />
            <InfoDescription label="Level" description={essay?.difficult} isLoading={isLoading} />
          </ChakraFlex>
        </ChakraFlex>
      </ChakraFlex>
      <ChakraDivider marginY={{ base: 'md', md: 'lg' }} borderColor="gray.400" />
      <ChakraFlex flexDirection="column" minW={0}>
        <ChakraHeading
          marginBottom="md"
          textStyle="title-with-border-bottom"
          fontSize={{ base: 'sm', md: 'md' }}
        >
          Brain Eye Coordination Settings
        </ChakraHeading>
        <ChakraFlex
          marginBottom="md"
          width={{ base: '100%', md: '50%' }}
          maxW="100%"
          minW={0}
          flexDirection="column"
        >
          <SimpleGrid columns={2} spacing={{ base: 3, md: 0 }} marginBottom="md" minW={0}>
            <ChakraFlex flex="1" flexDirection="column" minW={0}>
              <ChakraFormLabel {...fieldLabelProps}>Font Family</ChakraFormLabel>
              <ChakraSelect value={fontFamily} disabled={isLoading} onChange={(ev) => setFontFamily(ev.target.value)}>
                <option value="arial">Arial</option>
                <option value="Roboto">Roboto</option>
                <option value="Montserrat">Montserrat</option>
              </ChakraSelect>
            </ChakraFlex>
            <ChakraFlex flex="1" flexDirection="column" minW={0} mx={{ base: 0, md: 'xl' }}>
              <ChakraFormLabel {...fieldLabelProps}>Font Size</ChakraFormLabel>
              <ChakraNumberInput
                min={13}
                max={100}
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
          </SimpleGrid>

          <SimpleGrid
            columns={{ base: 1, md: 2 }}
            spacing={{ base: 5, md: 0 }}
            minW={0}
            mb={8}
            pb={4}
          >
            <ChakraFlex marginRight={{ base: 0, md: 'xl' }} flex="1" flexDirection="column" minW={0}>
              <ChakraFormLabel {...fieldLabelProps} mb={5}>
                Words Speed
              </ChakraFormLabel>
              <Slider min={100} max={1000} step={50} value={wordSpeed} onChange={setWordSpeed} />
            </ChakraFlex>
            <ChakraFlex flex="1" flexDirection="column" minW={0} pt={{ base: 2, md: 0 }}>
              <ChakraFormLabel {...fieldLabelProps} mb={5}>
                Number of Words
              </ChakraFormLabel>
              <Slider min={1} max={5} step={1} value={wordsNumber} onChange={setWordsNumber} />
            </ChakraFlex>
          </SimpleGrid>
        </ChakraFlex>
      </ChakraFlex>
      <ChakraFlex marginY={{ base: 'md', md: 'lg' }} alignItems="center" minW={0} gap={{ base: 3, md: 0 }}>
        <ChakraButton
          size="sm"
          color="white"
          paddingX="lg"
          marginRight={{ base: 0, md: 'lg' }}
          colorScheme="blue"
          borderRadius="sm"
          flexShrink={0}
          onClick={() => onStart({ fontFamily, fontSize, wordSpeed, wordsNumber })}
        >
          Start
        </ChakraButton>
        <ChakraDivider borderColor="gray.400" />
      </ChakraFlex>
      <ChakraFlex justifyContent="center" w="100%" minW={0} px={{ base: 1, md: 0 }}>
        <ChakraBox w={{ base: '100%', md: '900px' }} maxW="100%" minW={0}>
          <ChakraText
            width="100%"
            fontFamily={fontFamily}
            fontSize={{ base: Math.min(fontSize, 28), md: fontSize }}
            textAlign="center"
            wordBreak="break-word"
          >
            {'Mindflow will help me improve'
              .split(' ')
              .filter((w, index) => index < wordsNumber)
              .join(' ')}
          </ChakraText>
        </ChakraBox>
      </ChakraFlex>
    </ChakraFlex>
  );
};
