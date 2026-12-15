import React, { FC, useMemo } from 'react';

import { Box as ChakraBox, Text as ChakraText, Tooltip as ChakraTooltip } from '@chakra-ui/react';
import { Column } from 'react-table';

import { Icon, Table } from 'components/common';

import { EssayDocumentWithId, userFriendlyDifficultLevel } from 'types';

interface EssaysPanelListingProps {
  data?: EssayDocumentWithId[];
  isLoading?: boolean;
  onEdit: (essay: EssayDocumentWithId) => void;
}

// Same table on every size; below the breakpoints the lesser columns are hidden with CSS and their values are
// shown as a small grey line under the title instead (CSS rather than a JS breakpoint so it follows live resizes).
//  - tablets / small laptops (< xl): Title, Category, Total of sentences, Options (Author hidden)
//  - phones (< md): Title, Options
const responsiveTableSx = {
  '@media screen and (max-width: 79.99em)': {
    'th:nth-of-type(2), td:nth-of-type(2)': { display: 'none' },
    // Long titles wrap instead of pushing the table wider than the screen.
    'th:first-of-type, td:first-of-type': { width: 'auto', minWidth: 0, whiteSpace: 'normal', wordBreak: 'break-word' }
  },
  '@media screen and (max-width: 47.99em)': {
    'th:nth-of-type(3), td:nth-of-type(3), th:nth-of-type(4), td:nth-of-type(4)': { display: 'none' },
    'th:last-of-type, td:last-of-type': { width: '86px', minWidth: 0 }
  }
};

export const EssaysPanelListing: FC<EssaysPanelListingProps> = ({ data, isLoading, onEdit }) => {
  const getTableColumns = useMemo<Column<EssayDocumentWithId>[]>(() => {
    return [
      {
        id: 'name',
        width: '40%',
        Header: 'Title',
        accessor: (essay) => (
          // One block (the cell content is a flex row) so the grey line sits under the value, not beside it.
          <ChakraBox>
            {essay.name}
            <ChakraText display={{ base: 'block', xl: 'none' }} fontSize="xs" color="gray.500" mt={0.5}>
              {essay.author ?? '-'}
              <ChakraBox as="span" display={{ base: 'inline', md: 'none' }}>
                &nbsp;·{' '}
                <ChakraBox as="span" whiteSpace="nowrap">
                  {userFriendlyDifficultLevel[essay.category] ?? '-'}
                </ChakraBox>
                &nbsp;·{' '}
                <ChakraBox as="span" whiteSpace="nowrap">
                  {essay.totalOfSentences ?? '-'} sentences
                </ChakraBox>
              </ChakraBox>
            </ChakraText>
          </ChakraBox>
        )
      },
      { width: '20%', Header: 'Author', accessor: ({ author }) => author ?? '-' },
      { width: '20%', Header: 'Category', accessor: ({ category }) => userFriendlyDifficultLevel[category] },
      {
        id: 'totalOfSentences',
        width: '20%',
        // Below xl the long header doesn't wrap and needs the room, so a short label shows there.
        Header: (
          <>
            <ChakraBox as="span" display={{ base: 'inline', xl: 'none' }}>
              Sentences
            </ChakraBox>
            <ChakraBox as="span" display={{ base: 'none', xl: 'inline' }}>
              Total of sentences
            </ChakraBox>
          </>
        ),
        accessor: 'totalOfSentences'
      },
      {
        id: 'action',
        width: '10%',
        Header: 'Options',
        accessor: (essay) => (
          <ChakraTooltip hasArrow placement="left" label="Edit essay">
            <Icon color="blue.500" name="edit" onClick={() => onEdit(essay)} />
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
