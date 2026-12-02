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

  const getTableColumns = useMemo(
    () => [
      {
        Header: 'Name',
        width: '40%',
        minWidth: '240px',
        allowWrap: true,
        accessor: (row: EssayDocumentWithId) => {
          return (
            <Text whiteSpace="normal" wordBreak="break-word">
              {row.name}
            </Text>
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
        Header: 'Average words per minute(WPM)',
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
              <Text as="span" fontSize="sm" fontWeight="thin" color="gray.600" pl={1}>
                {done}/{total}
              </Text>
            </Grid>
          );
        }
      }
    ],
    [testResultList]
  );

  return (
    <Box w="100%" minW={0} overflowX="auto">
      {/* @ts-ignore */}
      <Table data={data ?? []} columns={getTableColumns} isLoading={isLoading} />
    </Box>
  );
};
