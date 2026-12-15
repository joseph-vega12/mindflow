import React, { FC, useMemo } from 'react';

import { Box, Flex as ChakraFlex, Text as ChakraText } from '@chakra-ui/react';
import { filter, get } from 'lodash';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from 'react-query';

import { BasePage, BasePageTitle } from 'components/layout/Pages';
import { BaseTestCard, BrainEyeTestResultsTable, PracticeTestResultsTable } from 'components/Pages/Library';
import { Loading } from 'components/common';

import { Essay } from 'types';
import { useTestResultList } from 'lib/firebase';
import { collection, doc, getDoc } from 'firebase/firestore';
import { db } from 'lib/firebase/firebaseInit';

// Desktop: fixed 220px results area (unchanged). Below lg the area is only as tall as its rows, up to 220px.
const boxStyle = {
  overflowY: { base: 'auto', lg: 'scroll' } as const,
  height: { base: 'auto', lg: '220px' },
  maxHeight: '220px',
  width: '100%',
  table: {
    display: 'table',
    width: '100%'
  }
};

export const LibraryEssay: FC = () => {
  const { essayId } = useParams<{ essayId: string }>();
  const navigate = useNavigate();

  const { data: essay, isLoading } = useQuery(['essays', essayId], async () => {
    const essay = await getDoc(doc(collection(db, 'essays'), essayId));

    return essay.data() as Essay;
  });
  const results = useTestResultList(['brain-eye-coordination', 'practice']);

  const { practiceTestResults, brainEyeTestResults } = useMemo(() => {
    const textTestResults = filter(results, { essayId });

    return {
      practiceTestResults: filter(textTestResults, { type: 'practice' }),
      brainEyeTestResults: filter(textTestResults, { type: 'brain-eye-coordination' })
    };
  }, [results, essayId]);

  const infos = useMemo<{ label: string; key: string; default?: any }[]>(() => {
    const dataKeys = [
      { label: 'Title', key: 'name' },
      { label: 'Number of words', key: 'wordsNumber' },
      { label: 'Difficulty', key: 'difficulty' }
    ];

    return dataKeys
      .map((keyStructure) => ({ ...keyStructure, value: get(essay, keyStructure.key) }))
      .filter((d) => d.value);
  }, [essay]);

  const testCards = (
    <>
      <BaseTestCard
        icon="practice_test"
        label="Practice"
        desktopWidth={250}
        completed={!!practiceTestResults.length}
        onClick={() => navigate(`/library/${essayId}/practice`)}
      >
        <Box sx={boxStyle}>
          {/* @ts-ignore */}
          <PracticeTestResultsTable data={practiceTestResults} isLoading={false} />
        </Box>
      </BaseTestCard>

      <BaseTestCard
        icon="brain_eye_coordination"
        label="Brain-Eye Coordination"
        desktopWidth={282}
        completed={!!brainEyeTestResults.length}
        onClick={() => navigate(`/library/${essayId}/brain-eye-coordination`)}
      >
        <Box sx={boxStyle}>
          {/* @ts-ignore */}
          <BrainEyeTestResultsTable data={brainEyeTestResults} />
        </Box>
      </BaseTestCard>
    </>
  );

  return (
    <BasePage width="100%" spacing="sm">
      <BasePageTitle
        paddingX={{ base: 0, md: 'xl' }}
        paddingBottom="md"
        display="flex"
        alignItems="baseline"
        flexDirection={{ base: 'column', md: 'row' }}
        flexWrap="wrap"
        title="Library"
        showGoBack={true}
        minW={0}
        w="100%"
      >
        <ChakraFlex
          marginLeft={{ base: 0, md: 'md' }}
          marginTop={{ base: 1, md: 0 }}
          gridGap={{ base: 1, sm: 2, md: 'lg' }}
          alignItems={{ base: 'flex-start', md: 'center' }}
          flexDirection={{ base: 'column', sm: 'row' }}
          flexWrap="wrap"
          minW={0}
          w={{ base: '100%', md: 'auto' }}
        >
          {infos.map(({ label, key }) => (
            <ChakraText
              key={key}
              color="gray.500"
              fontWeight="bold"
              fontSize={{ base: 'xs', sm: 'sm', md: 'md' }}
              minW={0}
              wordBreak="break-word"
            >
              {label}:
              <ChakraText as="span" paddingLeft="xs" color="black" fontWeight="400">
                {get(essay, key)}
              </ChakraText>
            </ChakraText>
          ))}
        </ChakraFlex>
      </BasePageTitle>

      <Loading isLoading={isLoading} width="100%">
        {/* Below lg: compact cards in a grid, one column on phones and two on tablets.
            lg+: the original row of fixed-width cards. */}
        <ChakraFlex
          display={{ base: 'grid', lg: 'flex' }}
          gridTemplateColumns={{ base: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }}
          justifyContent="flex-start"
          gridGap={{ base: 4, lg: 'lg' }}
          width="100%"
          minW={0}
          flexDirection="row"
          alignItems={{ base: 'stretch', lg: 'flex-start' }}
        >
          {testCards}
        </ChakraFlex>
      </Loading>
    </BasePage>
  );
};
