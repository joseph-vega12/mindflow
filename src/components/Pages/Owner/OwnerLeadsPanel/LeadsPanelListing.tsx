import React, { FC, ReactNode, useMemo } from 'react';

import { Box as ChakraBox, Text as ChakraText } from '@chakra-ui/react';

import { formatTimestamp } from 'lib/utils';

import { Table } from 'components/common';

import { LeadDocumentWithId, whereDidYouHearAboutUsOptions } from 'types';

interface LeadsPanelListingProps {
  data?: LeadDocumentWithId[];
  isLoading?: boolean;
  onSelectRows?: (rows: LeadDocumentWithId[]) => void;
}

// Same table on every size; below the breakpoints the lesser columns are hidden with CSS and their values are
// shown as a small grey line under the name instead (CSS rather than a JS breakpoint so it follows live resizes).
// Column 1 is the selection checkbox the shared Table adds, so Name is column 2.
//  - tablets / small laptops (< xl): checkbox, Name, Email, Date, Result
//  - phones (< md): checkbox, Name
const hiddenBelowXl = [4, 7, 8, 9, 10]; // Category, Heard About Us, Observation, Converted, Archived
const hiddenOnPhones = [3, 5, 6]; // Email, Date, Result
const toSelector = (columns: number[]) =>
  columns.map((n) => `th:nth-of-type(${n}), td:nth-of-type(${n})`).join(', ');

const responsiveTableSx = {
  '@media screen and (max-width: 79.99em)': {
    [toSelector(hiddenBelowXl)]: { display: 'none' },
    'th:nth-of-type(2), td:nth-of-type(2)': { width: 'auto', minWidth: 0, whiteSpace: 'normal', wordBreak: 'break-word' },
    // Date and Result only take the room their values need, the rest goes to Name and its grey line.
    [toSelector([5, 6])]: { width: '1%' }
  },
  '@media screen and (max-width: 47.99em)': {
    [toSelector(hiddenOnPhones)]: { display: 'none' }
  }
};

// One value of the grey summary line. Short values stay on one line so the line only breaks between them;
// free text (email, observation) may wrap so it never widens the table.
const Pair: FC<{ children: ReactNode; isFirst?: boolean; canWrap?: boolean }> = ({ children, isFirst, canWrap }) => (
  <>
    {!isFirst && '\u00a0· '}
    <ChakraBox as="span" whiteSpace={canWrap ? 'normal' : 'nowrap'} wordBreak={canWrap ? 'break-word' : undefined}>
      {children}
    </ChakraBox>
  </>
);

export const LeadsPanelListing: FC<LeadsPanelListingProps> = ({ data, isLoading, onSelectRows }) => {
  const getTableColumns = useMemo(() => {
    return [
      {
        id: 'name',
        width: '20%',
        Header: 'Name',
        accessor: (row: LeadDocumentWithId) => (
          // One block (the cell content is a flex row) so the grey line sits under the value, not beside it.
          <ChakraBox>
            {row.name}
            <ChakraText display={{ base: 'block', xl: 'none' }} fontSize="xs" color="gray.500" mt={0.5}>
              <ChakraBox as="span" display={{ base: 'inline', md: 'none' }}>
                <Pair isFirst canWrap>
                  {row.email}
                </Pair>
                <Pair>{row.timestamp ? formatTimestamp(row.timestamp, 'MM/DD/YYYY') : '-'}</Pair>
                <Pair>Result {row?.result?.wordSpeed || '-'}</Pair>
                {'\u00a0· '}
              </ChakraBox>
              <Pair isFirst>{row.category ?? '-'}</Pair>
              <Pair>Heard About Us: {whereDidYouHearAboutUsOptions[row?.whereDidYouHearAboutUs] || '-'}</Pair>
              {row?.whereDidYouHearAboutUsObservation && (
                <Pair canWrap>“{row.whereDidYouHearAboutUsObservation}”</Pair>
              )}
              <Pair>Converted: {row?.converted ? 'Yes' : 'No'}</Pair>
              <Pair>Archived: {row?.archived ? 'Yes' : 'No'}</Pair>
            </ChakraText>
          </ChakraBox>
        )
      },
      { width: '30%', Header: 'Email', accessor: 'email' },
      { width: '20%', Header: 'Category', accessor: 'category' },
      {
        width: '20%',
        Header: 'Date',
        accessor: (row: LeadDocumentWithId) => (row.timestamp ? formatTimestamp(row.timestamp, 'MM/DD/YYYY') : '-')
      },
      { Header: 'Result', accessor: (row: LeadDocumentWithId) => row?.result?.wordSpeed || '-' },
      {
        Header: 'Heard About Us',
        accessor: (row: LeadDocumentWithId) => whereDidYouHearAboutUsOptions[row?.whereDidYouHearAboutUs] || '-'
      },
      {
        Header: 'Heard About Us Observation',
        accessor: (row: LeadDocumentWithId) => row?.whereDidYouHearAboutUsObservation || '-'
      },
      { Header: 'Converted', accessor: (row: LeadDocumentWithId) => (row?.converted ? 'Yes' : 'No') },
      { Header: 'Archived', accessor: (row: LeadDocumentWithId) => (row?.archived ? 'Yes' : 'No') }
    ];
  }, [data]);

  return (
    // Flex column like the parent, so the inline-block table gets no line-box gap under it (desktop unchanged).
    <ChakraBox display="flex" flexDirection="column" w="100%" minW={0} sx={responsiveTableSx}>
      <Table
        data={data}
        columns={getTableColumns}
        isLoading={isLoading}
        isPageable={true}
        isSelectable={true}
        onSelectRows={(rows) => onSelectRows((rows as unknown) as LeadDocumentWithId[])}
      />
    </ChakraBox>
  );
};
