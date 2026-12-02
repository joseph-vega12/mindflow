import {
  Badge,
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
import React, { FC, useState } from 'react';

import { EssayOrCustomEssayDocumentWithId } from 'types';
import { InfoDescription } from 'components/common';

interface Props {
  essay?: EssayOrCustomEssayDocumentWithId;
  isLoading?: boolean;

  onStart: ({ fontFamily, fontSize }: { fontFamily: string; fontSize: number }) => void;
}

export const SpeedReadTestSettings: FC<Props> = ({ essay, isLoading = false, onStart }) => {
  const [fontFamily, setFontFamily] = useState<string>('Roboto');
  const [fontSize, setFontSize] = useState<number>(16);

  const fieldLabelProps = {
    fontSize: { base: 'sm', md: 'md' } as const
  };

  return (
    <ChakraFlex height="100%" flexDirection="column" w="100%" minW={0} maxW="100%">
      <ChakraFlex flexDirection="column" minW={0}>
        {essay?.isCustom && (
          <Badge
            width="fit-content"
            paddingX="sm"
            paddingY="xs"
            lineHeight="12px"
            colorScheme="orange"
            marginBottom="sm"
            borderRadius="xs"
          >
            Custom text
          </Badge>
        )}
        <ChakraFlex flexDirection="column" minW={0}>
          <InfoDescription
            marginBottom="sm"
            label="Essay Title"
            description={essay?.name}
            isLoading={isLoading}
            fontSize={{ base: 'sm', md: 'md' }}
            wordBreak="break-word"
          />
          <ChakraFlex marginBottom="sm" flexWrap="wrap" gap={{ base: 2, md: 0 }} minW={0}>
            <InfoDescription
              marginRight={{ base: 0, md: 'md' }}
              label="Number of words"
              description={essay?.totalOfSentences}
              isLoading={isLoading}
            />
            {/* @ts-ignore */}
            {!essay?.isCustom && <InfoDescription label="Level" description={essay?.difficult} isLoading={isLoading} />}
          </ChakraFlex>
          {essay?.author && (
            <InfoDescription marginBottom="sm" label="Essay Author" description={essay?.author} isLoading={isLoading} />
          )}
          {essay?.source && (
            <ChakraFlex minW={0}>
              <ChakraText color="gray.500" fontWeight="bolder" wordBreak="break-word">
                Essay Source:{' '}
                <ChakraText
                  color="blue.500"
                  as="span"
                  fontWeight="normal"
                  textDecoration="underline"
                  cursor="pointer"
                  onClick={() => window.open(essay.source, '_blank')}
                >
                  Link
                </ChakraText>
              </ChakraText>
            </ChakraFlex>
          )}
        </ChakraFlex>
      </ChakraFlex>
      <ChakraDivider marginY={{ base: 'md', md: 'lg' }} borderColor="gray.400" />
      <ChakraFlex flexDirection="column" minW={0}>
        <ChakraHeading
          marginBottom="md"
          textStyle="title-with-border-bottom"
          fontSize={{ base: 'sm', md: 'md' }}
        >
          Set Your Settings
        </ChakraHeading>
        <SimpleGrid
          columns={2}
          spacing={{ base: 3, md: 0 }}
          width={{ base: '100%', md: '80%', lg: '50%' }}
          maxW="100%"
          minW={0}
        >
          <ChakraFlex marginRight={{ base: 0, md: 'md' }} flex="1" flexDirection="column" minW={0}>
            <ChakraFormLabel {...fieldLabelProps}>Font Family</ChakraFormLabel>
            <ChakraSelect
              borderRadius="sm"
              value={fontFamily}
              disabled={isLoading}
              onChange={(ev) => setFontFamily(ev.target.value)}
            >
              <option value="arial">Arial</option>
              <option value="Roboto">Roboto</option>
              <option value="Montserrat">Montserrat</option>
            </ChakraSelect>
          </ChakraFlex>
          <ChakraFlex flexDirection="column" minW={0}>
            <ChakraFormLabel {...fieldLabelProps}>Font Size</ChakraFormLabel>
            <ChakraNumberInput
              min={13}
              max={35}
              value={fontSize}
              disabled={isLoading}
              onChange={(valueString) => setFontSize(Number(valueString))}
            >
              <ChakraNumberInputField borderRadius="sm" />
              <ChakraNumberInputStepper>
                <ChakraNumberIncrementStepper />
                <ChakraNumberDecrementStepper />
              </ChakraNumberInputStepper>
            </ChakraNumberInput>
          </ChakraFlex>
        </SimpleGrid>
      </ChakraFlex>
      <ChakraFlex marginY={{ base: 'md', md: 'lg' }} alignItems="center" minW={0} gap={{ base: 3, md: 0 }}>
        <ChakraButton
          size="sm"
          color="white"
          paddingX="lg"
          marginRight={{ base: 0, md: 'md' }}
          borderRadius="sm"
          colorScheme="blue"
          flexShrink={0}
          onClick={() => onStart({ fontFamily, fontSize })}
        >
          Start
        </ChakraButton>
        <ChakraDivider borderColor="gray.400" />
      </ChakraFlex>
      <ChakraFlex justifyContent="center" w="100%" minW={0} px={{ base: 1, md: 0 }}>
        <ChakraText
          width={{ base: '100%', md: '80%' }}
          maxW="100%"
          minW={0}
          fontFamily={fontFamily}
          fontSize={{ base: Math.min(fontSize, 18), md: fontSize }}
          style={{ textIndent: '30px' }}
          wordBreak="break-word"
        >
          Sometimes, an admissions or certification test can feel like a “life or death” situation if you have your
          heart set on going to school or being granted the "right" to perform as a professional in your field, such as
          with the medical boards or the BAR exam. You also may have reasonable concerns about taking the a test now,
          particularly if you have not had a lot of time to study, if you have been away from school, tests, and
          academics for a while, or if you just don’t like taking tests. So, what level of stress is appropriate?
        </ChakraText>
      </ChakraFlex>
    </ChakraFlex>
  );
};
