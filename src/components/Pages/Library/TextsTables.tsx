import React, { FC, useMemo } from 'react';

import { Box, Button, Flex, Grid, Skeleton, Text } from '@chakra-ui/react';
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
        width: '25%',
        accessor: (row: EssayDocumentWithId) => {
          return <Text whiteSpace="normal">{row.name}</Text>;
        }
      },
      {
        Header: 'Level',
        accessor: 'difficult',
        width: '20%'
      },
      {
        Header: 'Average words per minute(WPM)',
        width: '5%',
        accessor: (row: EssayDocumentWithId) => {
          return getProgress(row.id).avgWpm;
        }
      },
      {
        Header: 'Action',
        width: '10%',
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

  if (isLoading) {
    return (
      <Flex direction="column" gap={3} w="100%" minW={0}>
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} height={{ base: '96px', md: '48px' }} borderRadius="md" />
        ))}
      </Flex>
    );
  }

  return (
    <>
      {/* Mobile: compact cards — no horizontal scroll */}
      <Flex display={{ base: 'flex', md: 'none' }} direction="column" gap={3} w="100%" minW={0}>
        {(data ?? []).map((row) => {
          const { done, total, avgWpm } = getProgress(row.id);

          return (
            <Box
              key={row.id}
              w="100%"
              minW={0}
              borderWidth="1px"
              borderColor="gray.200"
              borderRadius="md"
              boxShadow="sm"
              px={3}
              py={3}
            >
              <Text fontWeight="600" fontSize="sm" color="blue.800" noOfLines={2} mb={2}>
                {row.name}
              </Text>
              <Flex justify="space-between" align="center" gap={2} mb={3} minW={0}>
                <Text fontSize="xs" color="gray.600">
                  Level: <Text as="span" color="gray.800">{row.difficult ?? '-'}</Text>
                </Text>
                <Text fontSize="xs" color="gray.600">
                  Avg WPM: <Text as="span" color="gray.800">{avgWpm}</Text>
                </Text>
                <Text fontSize="xs" color="gray.600">
                  {done}/{total}
                </Text>
              </Flex>
              <Button
                w="100%"
                variant="outline"
                colorScheme="gray"
                color="blue.900"
                size="sm"
                onClick={() => navigate(`/library/${row.id}`)}
              >
                Activities
              </Button>
            </Box>
          );
        })}
        {!data?.length && (
          <Text fontSize="sm" color="gray.500" textAlign="center" py={6}>
            No essays found.
          </Text>
        )}
      </Flex>

      {/* Desktop/tablet: full table */}
      <Box display={{ base: 'none', md: 'block' }} w="100%" minW={0}>
        {/* @ts-ignore */}
        <Table data={data ?? []} columns={getTableColumns} isLoading={false} />
      </Box>
    </>
  );
};
