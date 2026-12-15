import React, { FC, useMemo } from 'react';
import { Badge, Box, Button, Text } from '@chakra-ui/react';
import { find, groupBy } from 'lodash';
import { useNavigate } from 'react-router-dom';

import {
  BrainEyeTestResult,
  EssayOrCustomEssayDocumentWithId,
  FirestoreDocumentWithId,
  PracticeTestResult,
  SpeedTestResult
} from 'types';
import { formatTimestamp } from 'lib/utils';
import { Table } from 'components/common/Table';
import { useTestResultList } from 'lib/firebase';

interface Props {
  data: EssayOrCustomEssayDocumentWithId[];
  isLoading?: boolean;
}

export const TextsTable: FC<Props> = ({ data, isLoading }) => {
  const navigate = useNavigate();

  const speedTestsResults = useTestResultList<FirestoreDocumentWithId<SpeedTestResult>>(['speed-read']);
  const practiceAndBrainEyeTestResults = useTestResultList<(BrainEyeTestResult | PracticeTestResult)[]>([
    'brain-eye-coordination',
    'practice'
  ]);

  const blockedTests = groupBy(practiceAndBrainEyeTestResults, 'essayId');

  const getTextResults = (essayId: string): FirestoreDocumentWithId<SpeedTestResult> | undefined => {
    return find(speedTestsResults, ['essayId', essayId]);
  };

  const columns = useMemo(
    () => [
      {
        Header: 'Name',
        width: '40%',
        minWidth: '240px',
        allowWrap: true,
        accessor: (row: EssayOrCustomEssayDocumentWithId) => {
          const textResult = getTextResults(row.id);
          // Values of the columns hidden on smaller screens, as a small line under the name (see `responsiveTableSx`):
          // phones (< md) show all of them; tablets/small laptops (md–xl) only Level and Date.
          const details: { text: string; display: Record<string, string> }[] = [
            {
              // @ts-ignore
              text: row.isCustom ? 'Custom' : `Level ${row.difficult ?? '-'}`,
              display: { base: 'inline', xl: 'none' }
            },
            ...(textResult
              ? [
                  {
                    text: `${Math.floor(textResult.wordSpeed ?? 0)} WPM`,
                    display: { base: 'inline', md: 'none' }
                  },
                  { text: `${textResult.comprehension} comprehension`, display: { base: 'inline', md: 'none' } },
                  { text: formatTimestamp(textResult.timestamp), display: { base: 'inline', xl: 'none' } }
                ]
              : [])
          ];

          return (
            <Box display="flex" flexDirection="column" minW={0}>
              <Text whiteSpace="normal" wordBreak="break-word" fontSize={{ base: 'sm', md: 'inherit' }}>
                {row.name}
              </Text>
              <Text display={{ base: 'block', xl: 'none' }} fontSize="xs" color="gray.500" mt={0.5} whiteSpace="normal">
                {details.map(({ text, display }, index) => (
                  <Box as="span" key={text} display={display}>
                    {index > 0 ? ' · ' : ''}
                    {text}
                  </Box>
                ))}
              </Text>
            </Box>
          );
        }
      },
      {
        Header: 'Difficulty level',
        width: '12%',
        minWidth: '100px',
        accessor: (row: EssayOrCustomEssayDocumentWithId) => {
          if (!row.isCustom) {
            // @ts-ignore
            return row.difficult;
          }

          return <Badge colorScheme="blue">Custom</Badge>;
        }
      },
      {
        Header: 'Word Speed',
        width: '10%',
        accessor: (row: EssayOrCustomEssayDocumentWithId) => {
          const textResult = getTextResults(row.id);

          if (!textResult) return '-';

          return Math.floor(textResult.wordSpeed ?? 0);
        }
      },
      {
        Header: 'Comprehension',
        width: '15%',
        accessor: (row: EssayOrCustomEssayDocumentWithId) => {
          const textResult = getTextResults(row.id);

          if (!textResult) return '-';

          return textResult.comprehension;
        }
      },
      {
        Header: 'Date',
        width: '15%',
        accessor: (row: EssayOrCustomEssayDocumentWithId) => {
          const textResult = getTextResults(row.id);

          if (!textResult) return '-';

          return formatTimestamp(textResult.timestamp);
        }
      },
      {
        Header: 'Action',
        width: '20%',
        accessor: (row: EssayOrCustomEssayDocumentWithId) => {
          const textResult = getTextResults(row.id);

          if (textResult) {
            return (
              <Button
                disabled={row.isCustom}
                variant="outline"
                colorScheme="gray"
                color="blue.900"
                size="sm"
                onClick={() => navigate(`/speed-test/${row.id}/result`)}
              >
                Result
              </Button>
            );
          }

          if (blockedTests[row.id]) {
            return (
              <Button variant="outline" colorScheme="gray" color="red.900" disabled size="sm">
                Used for Practice
              </Button>
            );
          }

          return (
            <Button
              variant="outline"
              colorScheme="gray"
              color="blue.900"
              size="sm"
              onClick={() => navigate(`/speed-read/${row.id}`)}
              disabled={!!textResult}
            >
              Assessment
            </Button>
          );
        }
      }
    ],
    [data, speedTestsResults, blockedTests]
  );

  // The six columns only fit from xl (1280px); below that they pushed the action button off-screen behind a
  // sideways scroll. Same table, fewer columns; the hidden values sit under the name (see the Name column).
  //  - phones (< md): Name + Action
  //  - tablets / small laptops (md–xl): Name, Word Speed, Comprehension, Action (Difficulty + Date hidden)
  // CSS rather than a JS breakpoint so it follows live resizes/rotation.
  const responsiveTableSx = {
    '@media screen and (max-width: 79.99em)': {
      'th:nth-of-type(2), td:nth-of-type(2), th:nth-of-type(5), td:nth-of-type(5)': { display: 'none' },
      'th:first-of-type, td:first-of-type': { width: 'auto', minWidth: 0 }
    },
    '@media screen and (max-width: 47.99em)': {
      'th:nth-of-type(3), td:nth-of-type(3), th:nth-of-type(4), td:nth-of-type(4)': { display: 'none' },
      'th:last-of-type, td:last-of-type': { width: '150px', minWidth: 0 }
    }
  };

  return (
    <Box w="100%" minW={0} overflowX="auto" sx={responsiveTableSx}>
      {/* @ts-ignore */}
      <Table data={data ?? []} columns={columns} isLoading={isLoading} />
    </Box>
  );
};
