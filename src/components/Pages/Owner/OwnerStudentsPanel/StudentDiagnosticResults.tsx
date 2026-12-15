import React, { FC, useMemo } from 'react';

import { Box as ChakraBox, Flex as ChakraFlex, Text as ChakraText } from '@chakra-ui/react';

import { formatTimestamp } from 'lib/utils';

import { DiagnosticDocumentWithId, DiagnosticResultDocumentWithId } from 'types';
import { Table } from 'components/common';

type ResultItem = { diagnostic: DiagnosticDocumentWithId; result: DiagnosticResultDocumentWithId };
interface Props {
  data: ResultItem[];
  isLoading: boolean;
}

// Header with a short label below xl (1280px), where the long one doesn't wrap and widened the table.
const responsiveHeader = (short: string, full: string) => (
  <>
    <ChakraBox as="span" display={{ base: 'inline', xl: 'none' }}>
      {short}
    </ChakraBox>
    <ChakraBox as="span" display={{ base: 'none', xl: 'inline' }}>
      {full}
    </ChakraBox>
  </>
);

export const StudentDiagnosticResults: FC<Props> = ({ data, isLoading }) => {
  const getTableColumns = useMemo(() => {
    return [
      {
        width: '5%',
        Header: 'Order',
        id: 'order',
        accessor: (row: ResultItem) => row.diagnostic.order + 1
      },
      { width: '15%', Header: 'Test Type', id: 'category', accessor: 'diagnostic.category' },
      {
        width: '20%',
        Header: 'Name',
        id: 'name',
        accessor: (row: ResultItem) => {
          const score = row.result?.result?.totalScore ?? '-';
          // Values of the columns hidden on smaller screens (see `responsiveTableSx`), as a small line under the
          // name: tablets/small laptops (md–xl) miss Order, Test Type and Done At; phones (< md) also the answers.
          const details: { key: string; text: React.ReactNode; display: Record<string, string> }[] = [
            { key: 'order', text: `#${row.diagnostic.order + 1}`, display: { base: 'inline', xl: 'none' } },
            { key: 'category', text: row.diagnostic.category, display: { base: 'inline', xl: 'none' } },
            {
              key: 'answers',
              text: `${score}/${row.diagnostic.questions.length} correct`,
              display: { base: 'inline', md: 'none' }
            },
            ...(row.result?.timestamp
              ? [{ key: 'date', text: formatTimestamp(row.result?.timestamp), display: { base: 'inline', xl: 'none' } }]
              : [])
          ];

          return (
            <ChakraFlex flexDirection="column" minW={0}>
              <ChakraText
                as="span"
                whiteSpace={{ base: 'normal', xl: 'nowrap' }}
                wordBreak={{ base: 'break-word', xl: 'normal' }}
                fontSize={{ base: 'sm', md: 'inherit' }}
              >
                {row.diagnostic.name}
              </ChakraText>
              <ChakraText
                display={{ base: 'block', xl: 'none' }}
                fontSize="xs"
                color="gray.500"
                mt={0.5}
                whiteSpace="normal"
              >
                {details.map(({ key, text, display }, index) => (
                  <ChakraBox as="span" key={key} display={display}>
                    {index > 0 ? ' · ' : ''}
                    {text}
                  </ChakraBox>
                ))}
              </ChakraText>
            </ChakraFlex>
          );
        }
      },
      {
        width: '15%',
        Header: responsiveHeader('Questions', 'Total of Questions'),
        id: 'questionCount',
        accessor: (row: ResultItem) => row.diagnostic.questions.length
      },
      {
        width: '15%',
        Header: responsiveHeader('Correct', 'Correct Answers'),
        id: 'score',
        accessor: (row: ResultItem) => row.result?.result?.totalScore ?? '-'
      },
      {
        width: '15%',
        Header: responsiveHeader('Correct %', 'Correct Percentage'),
        id: 'percentage',
        accessor: (row: ResultItem) =>
          row.result?.result?.scorePercentage ? `${row.result?.result?.scorePercentage}%` : '-'
      },
      {
        width: '15%',
        Header: 'Done At',
        id: 'date',
        accessor: (row: ResultItem) => (row.result?.timestamp ? formatTimestamp(row.result?.timestamp) : '-')
      }
    ];
  }, [data]);

  // The seven columns only fit from xl (1280px); below that the table scrolled sideways inside its card.
  // Same table, fewer columns; hidden values sit under the diagnostic name.
  // Column order: 1 Order, 2 Test Type, 3 Name, 4 Total of Questions, 5 Correct Answers, 6 Correct Percentage, 7 Done At.
  //  - tablets / small laptops (md–xl): Name, Questions, Correct, Correct %
  //  - phones (< md): Name, Correct %
  // CSS rather than a JS breakpoint so it follows live resizes/rotation.
  const responsiveTableSx = {
    '@media screen and (max-width: 79.99em)': {
      'th:nth-of-type(1), td:nth-of-type(1), th:nth-of-type(2), td:nth-of-type(2), th:nth-of-type(7), td:nth-of-type(7)':
        { display: 'none' },
      'th:nth-of-type(3), td:nth-of-type(3)': { width: 'auto', minWidth: 0 }
    },
    '@media screen and (max-width: 47.99em)': {
      // Primary column takes the remaining width so the table fills the card.
      'th:nth-of-type(3), td:nth-of-type(3)': { width: '100%', minWidth: 0 },
      'th:nth-of-type(4), td:nth-of-type(4), th:nth-of-type(5), td:nth-of-type(5)': { display: 'none' },
      'th:nth-of-type(6), td:nth-of-type(6)': { width: '104px', minWidth: 0 }
    }
  };

  return (
    <ChakraBox w="100%" minW={0} overflowX="auto" sx={responsiveTableSx}>
      {/* @ts-ignore */}
      <Table isLoading={isLoading} columns={getTableColumns} data={data} />
    </ChakraBox>
  );
};
