import React, { FC, useMemo } from 'react';

import { Box, Text } from '@chakra-ui/react';

import { BrainEyeTestResult, FirebaseObjectWithKey } from 'types';
import { formatTimestamp } from 'lib/utils';
import { Table } from 'components/common/Table';

interface Props {
  data: FirebaseObjectWithKey<BrainEyeTestResult>[];
  isLoading?: boolean;
}

export const BrainEyeTestResultsTable: FC<Props> = ({ data, isLoading }) => {
  const columns = useMemo(
    () => [
      {
        Header: 'WPM',
        width: '34%',
        accessor: (row: FirebaseObjectWithKey<BrainEyeTestResult>) => {
          return <Text fontSize="sm">{row.wordSpeed}</Text>;
        },
        fontSize: '14px'
      },
      {
        Header: 'Comprehension',
        width: '33%',
        accessor: (row: FirebaseObjectWithKey<BrainEyeTestResult>) => {
          return <Text fontSize="sm">{row.comprehension}</Text>;
        },
        fontSize: '14px'
      },
      {
        Header: 'Date',
        width: '33%',
        accessor: (row: FirebaseObjectWithKey<BrainEyeTestResult>) => {
          return <Text fontSize="sm">{formatTimestamp(row.timestamp)}</Text>;
        },
        fontSize: '14px'
      }
    ],
    []
  );

  return (
    <Box w="100%" minW={0}>
      {/* @ts-ignore */}
      <Table data={data ?? []} columns={columns} isLoading={isLoading} />
    </Box>
  );
};
