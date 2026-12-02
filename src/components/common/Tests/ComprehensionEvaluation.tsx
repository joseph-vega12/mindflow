import { Box, Button, Radio, RadioGroup, FormLabel, Heading } from '@chakra-ui/react';
import { cloneDeep, get } from 'lodash';
import React, { FC, useEffect, useState } from 'react';

import { EssayComprehensionAnswerOption, EssayDocumentWithId } from 'types';
import { percentage } from 'lib/utils';
import { toast } from 'react-toastify';

interface Props {
  essay?: EssayDocumentWithId;

  onSubmit: (answers: EssayComprehensionAnswerOption[], percentage: number) => void;
  onSkip: () => void;
}

// Only once about the question
export const ComprehensionEvaluation: FC<Props> = ({ essay, onSubmit, onSkip }) => {
  const [answers, setAnswers] = useState<EssayComprehensionAnswerOption[]>([]);

  const handleSubmit = () => {
    if (answers.filter((ans) => ans).length !== essay?.questions?.length) {
      return toast.error('Please answer all questions');
    };

    const correctAnswers = answers
      .map((ans, idx) => ans === get(essay, ['questions', idx, 'correctAnswer']))
      .filter((ans) => ans);

    const comprehensionPercentage = percentage(correctAnswers.length, essay?.questions?.length ?? 0);

    onSubmit(answers, comprehensionPercentage);
  };

  useEffect(() => {
    if (!essay?.questions?.length) {
      onSkip();
    }
  }, [essay?.questions]);

  const handleAnswer = (idx: number, value: EssayComprehensionAnswerOption) => {
    setAnswers((prevState) => {
      const newAnswers = cloneDeep(prevState);

      newAnswers[idx] = value;

      return newAnswers;
    });
  };

  return (
    <Box height="100%" w="100%" minW={0} maxW="100%">
      <Heading textStyle="title-with-border-bottom" fontSize={{ base: 'sm', md: 'md' }} px={2} mb={3}>
        Test your comprehension
      </Heading>

      <Box width={{ base: '100%', md: '50%' }} maxW="100%" minW={0} my={{ base: 4, md: 8 }} mx={{ base: 0, md: 1 }}>
        {essay?.questions?.map((question, idx) => {
          const questionsKeys = ['a', 'b', 'c', 'd'];

          return (
            <Box key={idx} mb="md" minW={0}>
              <FormLabel
                mt={{ base: 4, md: 8 }}
                mb={{ base: 3, md: 6 }}
                as="legend"
                fontWeight="bold"
                fontSize={{ base: 'md', md: 'xl' }}
                lineHeight="1.4"
                wordBreak="break-word"
              >
                <b>{idx + 1})</b> {question?.label}:
              </FormLabel>
              <RadioGroup
                colorScheme="blue"
                // @ts-ignore
                onChange={(val) => handleAnswer(idx, val)}
                value={answers[idx]}
              >
                {questionsKeys.map((alternative) => {
                  return (
                    <Radio
                      key={alternative}
                      value={alternative}
                      borderColor="gray.300"
                      checked={answers[idx] === alternative}
                      my={1}
                      display="flex"
                      alignItems="flex-start"
                    >
                      <Box as="span" wordBreak="break-word">
                        {get(question, ['options', alternative])}
                      </Box>
                    </Radio>
                  );
                })}
              </RadioGroup>
            </Box>
          );
        })}
      </Box>

      <Box
        width={{ base: '100%', md: '50%' }}
        maxW="100%"
        minW={0}
        display="flex"
        justifyContent={{ base: 'stretch', md: 'flex-end' }}
        flexDirection={{ base: 'column-reverse', sm: 'row' }}
        gap={{ base: 2, sm: 0 }}
        my={6}
      >
        <Button colorScheme="gray" mr={{ base: 0, sm: 4 }} w={{ base: '100%', sm: 'auto' }} onClick={onSkip}>
          Skip
        </Button>
        <Button colorScheme="green" w={{ base: '100%', sm: 'auto' }} onClick={handleSubmit}>
          Submit
        </Button>
      </Box>
    </Box>
  );
};
