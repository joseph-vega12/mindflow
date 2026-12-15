import React, { FC, useMemo } from 'react';

import { Box as ChakraBox, Flex as ChakraFlex, Text as ChakraText } from '@chakra-ui/react';
import { Column } from 'react-table';

import { Table } from 'components/common';

import { CouponDocumentWithId } from 'types';

export const CouponsPanelListing: FC<any> = ({ data, isLoading, onSelectRows }) => {
  const getTableColumns = useMemo<Column<CouponDocumentWithId>[]>(() => {
    return [
      {
        id: 'code',
        width: '20%',
        Header: 'Code',
        accessor: (row: CouponDocumentWithId) => (
          <ChakraFlex flexDirection="column" minW={0}>
            <ChakraText
              as="span"
              whiteSpace={{ base: 'normal', md: 'nowrap' }}
              wordBreak={{ base: 'break-word', md: 'normal' }}
              fontSize={{ base: 'sm', md: 'inherit' }}
            >
              {row.code}
            </ChakraText>
            {/* Phones: Name, Price and Expiry date columns are hidden (see `phoneTableSx`), shown here instead. */}
            <ChakraText
              display={{ base: 'block', md: 'none' }}
              fontSize="xs"
              color="gray.500"
              mt={0.5}
              whiteSpace="normal"
            >
              {[row.name, row.price, row.expiryDate].filter((value) => value !== undefined && value !== '').join(' · ')}
            </ChakraText>
          </ChakraFlex>
        )
      },
      { width: '40%', Header: 'Name', accessor: 'name' },
      { width: '20%', Header: 'Price', accessor: 'price' },
      { width: '20%', Header: 'Expiry date', accessor: 'expiryDate' }
    ];
  }, [data]);

  // Phones (< md): checkbox + Code only; Name, Price and Expiry date move under the code. From md all columns fit.
  // Column order: 1 checkbox, 2 Code, 3 Name, 4 Price, 5 Expiry date. CSS so it follows live resizes/rotation.
  const phoneTableSx = {
    '@media screen and (max-width: 47.99em)': {
      'th:nth-of-type(n+3), td:nth-of-type(n+3)': { display: 'none' },
      'th:nth-of-type(2), td:nth-of-type(2)': { width: '100%', minWidth: 0 }
    }
  };

  return (
    <ChakraBox w="100%" minW={0} overflowX="auto" sx={phoneTableSx}>
      <Table
        isPageable={true}
        isLoading={isLoading}
        columns={getTableColumns}
        data={data}
        isSelectable={true}
        onSelectRows={(rows) => onSelectRows((rows as unknown) as CouponDocumentWithId[])}
      />
    </ChakraBox>
  );
};
