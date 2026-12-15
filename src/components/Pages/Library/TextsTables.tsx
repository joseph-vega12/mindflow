import React, { FC, useMemo } from 'react';

import { Box, Button, Grid, Text } from '@chakra-ui/react';
import { filter, meanBy, uniqBy } from 'lodash';
import { useNavigate } from 'react-router-dom';

import { BrainEyeTestResult, EssayDocumentWithId, PracticeTestResult, UserTestType } from 'types';
import { Table } from 'components/common/Table';
import { useTestResultList } from 'lib/firebase';

interface TextsTableProps {
  data: EssayDocumentWithId[];
  isLoading?: boolean;
}

export const TextsTable: FC<TextsTableProps> = ({ data, isLoading }) => {
  const navigate = useNavigate();

  const testResultList = useTestResultList<BrainEyeTestResult | PracticeTestResult>([
    'brain-eye-coordination',
    'practice'
  ]);

  const getTextResults = (essayId: string) => {
    return filter(testResultList, { essayId });
  };

  const getProgress = (essayId: string) => {
    const textResults = getTextResults(essayId);
    const availableTestsTypes: UserTestType[] = ['brain-eye-coordination', 'practice'];
    const doneTestsTypes = uniqBy(textResults, 'type');
    return {
      done: doneTestsTypes.length,
      total: availableTestsTypes.length,
      avgWpm: meanBy(filter(textResults, 'wordSpeed'), 'wordSpeed') || '-'
    };
  };

  // Phones (< md): the 4 columns don't fit, which pushed "Activities" off-screen behind a sideways scroll.
  // Same table, but Level and WPM columns are hidden with CSS (see `phoneTableSx`) and shown as a small
  // line under the name instead. CSS rather than a JS breakpoint so it follows live resizes/rotation.
  const getTableColumns = useMemo(
    () => [
      {
        Header: 'Name',
        width: '40%',
        minWidth: '240px',
        allowWrap: true,
        accessor: (row: EssayDocumentWithId) => {
          const avgWpm = getProgress(row.id).avgWpm;

          return (
            <Box display="flex" flexDirection="column" minW={0}>
              <Text whiteSpace="normal" wordBreak="break-word" fontSize={{ base: 'sm', md: 'inherit' }}>
                {row.name}
              </Text>
              <Text display={{ base: 'block', md: 'none' }} fontSize="xs" color="gray.500" mt={0.5} whiteSpace="normal">
                Level {row.difficult ?? '-'}
                {typeof avgWpm === 'number' ? ` · ${Math.round(avgWpm)} WPM` : ''}
              </Text>
            </Box>
          );
        }
      },
      {
        Header: 'Level',
        accessor: 'difficult',
        width: '15%',
        minWidth: '100px'
      },
      {
        id: 'avgWpm',
        // Tablets and small laptops (below xl): the long header doesn't wrap and pushed "Action" off-screen,
        // so a short label shows there. From xl (1280px) the full header fits.
        Header: (
          <>
            <Box as="span" display={{ base: 'inline', xl: 'none' }}>
              Avg. WPM
            </Box>
            <Box as="span" display={{ base: 'none', xl: 'inline' }}>
              Average words per minute(WPM)
            </Box>
          </>
        ),
        width: '20%',
        minWidth: '120px',
        accessor: (row: EssayDocumentWithId) => {
          return getProgress(row.id).avgWpm;
        }
      },
      {
        Header: 'Action',
        width: '20%',
        minWidth: '140px',
        accessor: (row: EssayDocumentWithId) => {
          const { done, total } = getProgress(row.id);

          return (
            <Grid display="flex" alignItems="center" gap={2} minW={0}>
              <Button
                variant="outline"
                colorScheme="gray"
                color="blue.900"
                size="sm"
                onClick={() => navigate(`/library/${row.id}`)}
              >
                Activities
              </Button>
              <Text as="span" fontSize="sm" fontWeight="thin" color="gray.600" pl={{ base: 0, md: 1 }}>
                {done}/{total}
              </Text>
            </Grid>
          );
        }
      }
    ],
    [testResultList]
  );

  // Phones: hide Level + WPM columns, let Name take the space and give Action a fixed width.
  const phoneTableSx = {
    '@media screen and (max-width: 47.99em)': {
      'th:nth-of-type(2), td:nth-of-type(2), th:nth-of-type(3), td:nth-of-type(3)': { display: 'none' },
      'th:first-of-type, td:first-of-type': { width: 'auto', minWidth: 0 },
      'th:last-of-type, td:last-of-type': { width: '132px', minWidth: 0 }
    }
  };

  return (
    <Box w="100%" minW={0} overflowX="auto" sx={phoneTableSx}>
      {/* @ts-ignore */}
      <Table data={data ?? []} columns={getTableColumns} isLoading={isLoading} />
    </Box>
  );
};
