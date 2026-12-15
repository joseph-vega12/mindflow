import React, { FC, useMemo } from 'react';

import { Box as ChakraBox, Text as ChakraText, Tooltip as ChakraTooltip } from '@chakra-ui/react';
import { Column } from 'react-table';

import { Icon, Table } from 'components/common';

import { DiagnosticDocumentWithId } from 'types';

interface DiagnosticsPanelListingProps {
  data?: DiagnosticDocumentWithId[];
  isLoading?: boolean;
  onEdit: (diagnostic: DiagnosticDocumentWithId) => void;
}

// Same table on every size. Tablets and up show every column (they fit from 768px). On phones (< md) Author,
// Category and Total of sentences are hidden with CSS and shown as a small grey line under the title instead;
// Test Type stays because most diagnostics have no title. CSS rather than a JS breakpoint so it follows live resizes.
const responsiveTableSx = {
  '@media screen and (max-width: 47.99em)': {
    'th:nth-of-type(2), td:nth-of-type(2), th:nth-of-type(4), td:nth-of-type(4), th:nth-of-type(5), td:nth-of-type(5)': {
      display: 'none'
    },
    'th:first-of-type, td:first-of-type': { width: 'auto', minWidth: 0, whiteSpace: 'normal', wordBreak: 'break-word' },
    'th:last-of-type, td:last-of-type': { width: '86px', minWidth: 0 }
  }
};

export const DiagnosticsPanelListing: FC<DiagnosticsPanelListingProps> = ({ data, isLoading, onEdit }) => {
  const getTableColumns = useMemo<Column<DiagnosticDocumentWithId>[]>(() => {
    return [
      {
        id: 'title',
        width: '40%',
        Header: 'Title',
        accessor: (diagnostic) => (
          // One block (the cell content is a flex row) so the grey line sits under the value, not beside it.
          <ChakraBox>
            {diagnostic.title}
            <ChakraText display={{ base: 'block', md: 'none' }} fontSize="xs" color="gray.500" mt={0.5}>
              {[
                diagnostic.author && diagnostic.author !== '-' ? diagnostic.author : null,
                diagnostic.category?.toUpperCase(),
                diagnostic.totalOfSentences != null ? `${diagnostic.totalOfSentences} sentences` : null
              ]
                .filter(Boolean)
                .map((value, index) => (
                  <React.Fragment key={index}>
                    {index > 0 && '\u00a0· '}
                    <ChakraBox as="span" whiteSpace="nowrap">
                      {value}
                    </ChakraBox>
                  </React.Fragment>
                ))}
            </ChakraText>
          </ChakraBox>
        )
      },
      { width: '20%', Header: 'Author', accessor: ({ author }) => author ?? '-' },
      { width: '20%', Header: 'Test Type', accessor: 'name' },
      {
        width: '20%',
        Header: 'Category',
        accessor: ({ category }) => {
          return category.toUpperCase();
        }
      },
      { width: '20%', Header: 'Total of sentences', accessor: 'totalOfSentences' },
      {
        id: 'action',
        width: '10%',
        Header: 'Options',
        accessor: (diagnostic) => (
          <ChakraTooltip hasArrow placement="left" label="Edit Diagnostic">
            <Icon color="blue.500" name="edit" onClick={() => onEdit(diagnostic)} />
          </ChakraTooltip>
        )
      }
    ];
  }, [data]);

  return (
    // Flex column like the parent, so the inline-block table gets no line-box gap under it (desktop unchanged).
    <ChakraBox display="flex" flexDirection="column" w="100%" minW={0} sx={responsiveTableSx}>
      <Table isPageable={true} isLoading={isLoading} columns={getTableColumns} data={data} />
    </ChakraBox>
  );
};
