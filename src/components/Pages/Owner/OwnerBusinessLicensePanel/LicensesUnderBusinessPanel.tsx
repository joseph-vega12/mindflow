import { sortBy } from 'lodash';
import React, { useCallback } from 'react';

import { Box as ChakraBox, Flex as ChakraFlex, Text as ChakraText } from '@chakra-ui/react';

import { formatTimestamp } from 'lib/utils';

import { FirebaseObjectWithKey, License, UserDetails } from 'types';
import { Table } from 'components/common';

type TableItem = {
  license: FirebaseObjectWithKey<License>;
  user?: UserDetails;
};

export const LicensesUnderBusinessPanel = ({ isLoading, data }) => {
  const tableColumns = [
    {
      id: 'studentName',
      Header: 'Student Name',
      width: '25%',
      accessor: (row: TableItem) => {
        // Values of the columns hidden on smaller screens (see `responsiveTableSx`), as a small line under the
        // name: tablets/small laptops (md–xl) miss Duration + Activation; phones (< md) also Expiration.
        const details: { key: string; text: string; display: Record<string, string> }[] = [
          { key: 'duration', text: `${row.license.durationDays} days`, display: { base: 'inline', xl: 'none' } },
          {
            key: 'activation',
            text: `Activated ${row.license.activationDate ? formatTimestamp(row.license?.activationDate) : '-'}`,
            display: { base: 'inline', xl: 'none' }
          },
          {
            key: 'expiration',
            text: `Expires ${row.license.expirationDate ? formatTimestamp(row.license?.expirationDate) : '-'}`,
            display: { base: 'inline', md: 'none' }
          }
        ];

        return (
          <ChakraFlex flexDirection="column" minW={0}>
            <ChakraText isTruncated={true} textAlign="center">
              {row.license.user?.firstName} {row.license.user?.lastName}
            </ChakraText>
            <ChakraText
              display={{ base: 'block', xl: 'none' }}
              fontSize="xs"
              color="gray.500"
              mt={0.5}
              textAlign="center"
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
      Header: 'Duration Days',
      width: '25%',
      accessor: (row: TableItem) => {
        return row.license.durationDays + ' days';
      }
    },
    {
      Header: 'Activation Date',
      width: '25%',
      accessor: (row: TableItem) => (row.license.activationDate ? formatTimestamp(row.license?.activationDate) : '-')
    },
    {
      Header: 'Expiration Date',
      width: '25%',
      accessor: (row: TableItem) => (row.license.expirationDate ? formatTimestamp(row.license?.expirationDate) : '-')
    },
    {
      Header: 'Status',
      width: '30%',
      accessor: (row: TableItem) => {
        const colors: Record<License['status'], string> = {
          ACTIVE: 'green.500',
          INACTIVE: 'gray.500',
          EXPIRED: 'red.500'
        };
        return (
          <ChakraText fontWeight="normal" cisTruncated={true} textAlign="center" color={colors[row.license.status]}>
            {row.license.status}
          </ChakraText>
        );
      }
    }
  ];

  const prepareTableData = useCallback(() => {
    if (!data) return [];

    const licensesUsers = data?.map((license: License) => {
      if (!license) return null;
      return {
        license
      };
    });

    return sortBy(licensesUsers, 'license.status');
  }, [data]);

  const tableData = prepareTableData();

  // The five columns only fit from xl (1280px); below that the table scrolled sideways inside its card.
  // Same table, fewer columns; hidden values sit under the student name.
  // Column order: 1 Student Name, 2 Duration Days, 3 Activation Date, 4 Expiration Date, 5 Status.
  //  - tablets / small laptops (md–xl): Student Name, Expiration Date, Status
  //  - phones (< md): Student Name, Status
  // CSS rather than a JS breakpoint so it follows live resizes/rotation.
  const responsiveTableSx = {
    '@media screen and (max-width: 79.99em)': {
      'th:nth-of-type(2), td:nth-of-type(2), th:nth-of-type(3), td:nth-of-type(3)': { display: 'none' },
      'th:first-of-type, td:first-of-type': { width: 'auto', minWidth: 0 }
    },
    '@media screen and (max-width: 47.99em)': {
      // Primary column takes the remaining width so the table fills the card.
      'th:first-of-type, td:first-of-type': { width: '100%', minWidth: 0 },
      'th:nth-of-type(4), td:nth-of-type(4)': { display: 'none' },
      'th:last-of-type, td:last-of-type': { width: '104px', minWidth: 0 }
    }
  };

  return (
    <ChakraFlex direction="column" minW={0} overflowX="auto" sx={responsiveTableSx}>
      <Table isPageable={true} isLoading={isLoading} data={tableData} columns={tableColumns} />
    </ChakraFlex>
  );
};
