import React, { FC, useMemo } from 'react';

import { Box as ChakraBox, Flex as ChakraFlex, Text as ChakraText, Tooltip as ChakraTooltip } from '@chakra-ui/react';

import { formatTimestamp } from 'lib/utils';
import { LicenseDocumentWithId } from 'types';

import { Icon, Table } from 'components/common';
import { useNavigate } from 'react-router-dom';

interface LicensePanelListingProps {
  data: LicenseDocumentWithId[];
  isLoading: boolean;
  onEditLicense: (license: LicenseDocumentWithId) => void;
  onSelectedRows: (rows: LicenseDocumentWithId[]) => void;
}

export const LicensePanelListing: FC<LicensePanelListingProps> = ({
  data,
  isLoading,
  onEditLicense,
  onSelectedRows
}) => {
  const navigate = useNavigate();

  const getLicenseStatusColor = (status: LicenseDocumentWithId['status']): string =>
  ({
    ACTIVE: 'green.500',
    INACTIVE: 'gray.500',
    EXPIRED: 'red.500'
  }[status]);

  const getTableColumns = useMemo(() => {
    return [
      {
        id: 'student',
        width: '20%',
        Header: 'Student',
        accessor: (row: LicenseDocumentWithId) => {
          const studentName = row.user ? `${row?.user?.firstName} ${row?.user?.lastName}` : '-';
          // Values of the columns hidden on smaller screens (see `responsiveTableSx`), as a small line under the
          // name: tablets/small laptops (md–xl) miss Duration + Activation; phones (< md) also Expiration + Status.
          const details: { key: string; content: React.ReactNode; display: Record<string, string> }[] = [
            { key: 'duration', content: `${row.durationDays} days`, display: { base: 'inline', xl: 'none' } },
            {
              key: 'activation',
              content: `Activated ${row.activationDate ? formatTimestamp(row?.activationDate) : '-'}`,
              display: { base: 'inline', xl: 'none' }
            },
            {
              key: 'expiration',
              content: `Expires ${row.expirationDate ? formatTimestamp(row?.expirationDate) : '-'}`,
              display: { base: 'inline', md: 'none' }
            },
            {
              key: 'status',
              content: (
                <ChakraText as="span" color={getLicenseStatusColor(row.status)}>
                  {row.status}
                </ChakraText>
              ),
              display: { base: 'inline', md: 'none' }
            }
          ];

          return (
            <ChakraFlex flexDirection="column" minW={0}>
              <ChakraText
                as="span"
                whiteSpace={{ base: 'normal', xl: 'nowrap' }}
                wordBreak={{ base: 'break-word', xl: 'normal' }}
                fontSize={{ base: 'sm', md: 'inherit' }}
              >
                {studentName}
              </ChakraText>
              <ChakraText
                display={{ base: 'block', xl: 'none' }}
                fontSize="xs"
                color="gray.500"
                mt={0.5}
                whiteSpace="normal"
              >
                {details.map(({ key, content, display }, index) => (
                  <ChakraBox as="span" key={key} display={display}>
                    {index > 0 ? ' · ' : ''}
                    {content}
                  </ChakraBox>
                ))}
              </ChakraText>
            </ChakraFlex>
          );
        }
      },
      { width: '20%', Header: 'Duration Days', accessor: (row: LicenseDocumentWithId) => `${row.durationDays} days` },
      {
        width: '20%',
        Header: 'Activation Date',
        accessor: (row: LicenseDocumentWithId) => (row.activationDate ? formatTimestamp(row?.activationDate) : '-')
      },
      {
        width: '20%',
        Header: 'Expiration Date',
        accessor: (row: LicenseDocumentWithId) => (row.expirationDate ? formatTimestamp(row?.expirationDate) : '-')
      },
      {
        width: '20%',
        Header: 'License Status',
        accessor: (row: LicenseDocumentWithId) => (
          <ChakraText fontWeight="normal" color={getLicenseStatusColor(row.status)}>
            {row.status}
          </ChakraText>
        )
      },
      {
        width: '20%',
        Header: 'Actions',
        accessor: (row: LicenseDocumentWithId) => (
          <ChakraFlex justifyContent="center">
            <ChakraTooltip hasArrow label="Edit license">
              <Icon
                name="edit"
                color="gray.500"
                marginRight="sm"
                transitionDuration="0.3s"
                _hover={{
                  color: 'orange.500'
                }}
                onClick={() => onEditLicense(row)}
              />
            </ChakraTooltip>
            <ChakraTooltip hasArrow label="Check user">
              <Icon
                name="user"
                color="green.500"
                transitionDuration="0.3s"
                onClick={() => {
                  navigate('/owner/students/' + row.user?.id);
                  // return row.user?.id ? router.push('/owner/students/' + row.user?.id) : toast.warn('This license does not have any student')
                }}
              />
            </ChakraTooltip>
          </ChakraFlex>
        )
      }
    ];
  }, [data]);

  // The seven columns (checkbox included) only fit from xl (1280px); below that the action icons ended up
  // off-screen behind a sideways scroll. Same table, fewer columns; hidden values sit under the student name.
  // Column order: 1 checkbox, 2 Student, 3 Duration, 4 Activation, 5 Expiration, 6 Status, 7 Actions.
  //  - tablets / small laptops (md–xl): checkbox, Student, Expiration, Status, Actions
  //  - phones (< md): checkbox, Student, Actions
  // CSS rather than a JS breakpoint so it follows live resizes/rotation.
  const responsiveTableSx = {
    '@media screen and (max-width: 79.99em)': {
      'th:nth-of-type(3), td:nth-of-type(3), th:nth-of-type(4), td:nth-of-type(4)': { display: 'none' },
      'th:nth-of-type(2), td:nth-of-type(2)': { width: 'auto', minWidth: 0 }
    },
    '@media screen and (max-width: 47.99em)': {
      // Primary column takes the remaining width so the table fills the card.
      'th:nth-of-type(2), td:nth-of-type(2)': { width: '100%', minWidth: 0 },
      'th:nth-of-type(5), td:nth-of-type(5), th:nth-of-type(6), td:nth-of-type(6)': { display: 'none' },
      'th:last-of-type, td:last-of-type': { width: '96px', minWidth: 0 }
    }
  };

  return (
    <ChakraBox w="100%" minW={0} overflowX="auto" sx={responsiveTableSx}>
      <Table
        isPageable={true}
        isLoading={isLoading}
        columns={getTableColumns}
        data={data}
        isSelectable={true}
        onSelectRows={(rows) => onSelectedRows((rows as unknown) as LicenseDocumentWithId[])}
      />
    </ChakraBox>
  );
};
