import { Box, Button, Text as ChakraText, Grid, Progress } from '@chakra-ui/react';
import { useInterval } from 'lib/customHooks/useInterval';
import React, { FC, useEffect, useMemo, useState } from 'react';

import { BrainEyeTestConfig } from './index';

interface Props {
  testConfig: BrainEyeTestConfig;
  text: string;

  onFinishTest: () => void;
  onGiveUp: () => void;
}

export const BrainEyeTest: FC<Props> = ({ text, onFinishTest, onGiveUp, testConfig }) => {
  const { wordSpeed, wordsNumber, fontFamily, fontSize } = testConfig;
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState<number>(0);

  const sentences = useMemo(() => {
    const wordsArray = text.split(' ');

    const sentences = [];
    do {
      sentences.push(wordsArray.splice(0, wordsNumber).join(' '));
    } while (wordsArray.length);

    return sentences;
  }, [text, wordsNumber]);

  const interval = (60 * 1000) / wordSpeed;

  const { stop } = useInterval(
    () => {
      setCurrentSentenceIndex((prevState) => prevState + 1);
    },
    { interval, started: true }
  );

  useEffect(() => {
    if (currentSentenceIndex === sentences.length) {
      stop();
      onFinishTest();
    }
  }, [currentSentenceIndex]);

  const handleGiveUp = () => {
    stop();
    onGiveUp();
  };

  return (
    <Grid
      templateColumns={{ base: '1fr', md: '3fr 6fr 3fr' }}
      alignItems="center"
      w="100%"
      minW={0}
      maxW="100%"
    >
      <Box display={{ base: 'none', md: 'block' }} />
      <Box textAlign="center" w={{ base: '100%', md: '1200px' }} maxW="100%" minW={0} mx="auto" px={{ base: 1, md: 0 }}>
        <Button colorScheme="gray" onClick={handleGiveUp} mx="auto" size={{ base: 'sm', md: 'md' }}>
          Cancel
        </Button>
        <Box my={{ base: 3, md: 4 }} minW={0}>
          <ChakraText
            fontFamily={fontFamily}
            fontSize={{ base: Math.min(fontSize, 28), md: fontSize }}
            wordBreak="break-word"
          >
            {sentences[currentSentenceIndex] ?? ''}
          </ChakraText>
        </Box>
        <Box my={{ base: 4, md: 6 }} minW={0}>
          <Progress
            min={0}
            max={sentences.length}
            value={currentSentenceIndex}
            colorScheme="teal"
            my={4}
            mx="auto"
            w="100%"
          />
        </Box>
      </Box>
    </Grid>
  );
};
