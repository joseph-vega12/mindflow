import React, { FC, useMemo } from 'react';

import {
  Box as ChakraBox,
  Button as ChakraButton,
  Flex as ChakraFlex,
  Text as ChakraText,
  Switch as ChakraSwitch,
  Tooltip as ChakraTooltip
} from '@chakra-ui/react';

import { Column } from 'react-table';
import { formatTimestamp } from 'lib/utils';

import { Icon, Table } from 'components/common';
import { useNavigate } from 'react-router-dom';

import { Business, BusinessDocumentWithId } from 'types';

interface BusinessesPanelListingProps {
  data?: BusinessDocumentWithId[];
  onEditBusiness: (business: Business) => void;
  onToggleSwitch: (business: Business) => void;
  isLoading?: boolean;
  refetch: () => void;
}

export const ManageBusinessPanelListing: FC<BusinessesPanelListingProps> = ({
  data,
  isLoading,
  onEditBusiness,
  onToggleSwitch
}) => {
  const navigate = useNavigate();

  const getTableColumns = useMemo<Column<BusinessDocumentWithId>[]>(() => {
    return [
      {
        id: 'business',
        width: '15%',
        Header: 'Business Name',
        accessor: (row) => {
          // Values of the columns hidden on smaller screens (see `responsiveTableSx`), as a small line under the
          // business name: tablets/small laptops (md–xl) miss Email, Phone, License Price and date; phones (< md)
          // also Name and Number of licenses.
          const details: { key: string; text: React.ReactNode; display: Record<string, string> }[] = [
            { key: 'name', text: row.name, display: { base: 'inline', md: 'none' } },
            { key: 'email', text: row.email, display: { base: 'inline', xl: 'none' } },
            { key: 'phone', text: row.phone, display: { base: 'inline', xl: 'none' } },
            { key: 'quantity', text: `${row.quantity ?? '-'} licenses`, display: { base: 'inline', md: 'none' } },
            ...(row.licensePrice
              ? [{ key: 'price', text: `$${row.licensePrice}.00`, display: { base: 'inline', xl: 'none' } }]
              : []),
            { key: 'date', text: formatTimestamp(row.timestamp, 'MM/DD/YYYY'), display: { base: 'inline', xl: 'none' } }
          ].filter(({ text }) => !!text);

          return (
            <ChakraFlex flexDirection="column" minW={0}>
              <ChakraText
                as="span"
                whiteSpace={{ base: 'normal', xl: 'nowrap' }}
                wordBreak={{ base: 'break-word', xl: 'normal' }}
                fontSize={{ base: 'sm', md: 'inherit' }}
              >
                {row.business}
              </ChakraText>
              <ChakraText
                display={{ base: 'block', xl: 'none' }}
                fontSize="xs"
                color="gray.500"
                mt={0.5}
                whiteSpace="normal"
                wordBreak="break-word"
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
      { width: '15%', Header: 'Name', accessor: 'name' },
      { width: '15%', Header: 'Email', accessor: 'email' },
      {
        width: '15%',
        Header: 'Phone',
        accessor: (row) => {
          return row.phone;
        }
      },
      {
        id: 'quantity',
        width: '15%',
        // Below xl the long header doesn't wrap and pushed "Options" off-screen, so a short label shows there.
        Header: (
          <>
            <ChakraBox as="span" display={{ base: 'inline', xl: 'none' }}>
              Licenses
            </ChakraBox>
            <ChakraBox as="span" display={{ base: 'none', xl: 'inline' }}>
              Number of licenses
            </ChakraBox>
          </>
        ),
        accessor: (row) => {
          return row.quantity;
        }
      },
      {
        width: '15%',
        Header: 'License Price',
        accessor: (row) => {
          return row.licensePrice ? `$${row.licensePrice}.00` : [];
        }
      },
      {
        width: '15%',
        Header: 'date',
        accessor: (row) => {
          return formatTimestamp(row.timestamp, 'MM/DD/YYYY');
        }
      },
      {
        id: 'action',
        width: '10%',
        Header: 'Options',
        accessor: (row) => {
          return (
            <ChakraFlex alignItems="center">
              <ChakraTooltip hasArrow label="Edit Business">
                <Icon
                  name="edit"
                  color="gray.500"
                  marginRight="sm"
                  transitionDuration="0.3s"
                  _hover={{
                    color: 'orange.500'
                  }}
                  onClick={() => {
                    onEditBusiness(row);
                  }}
                />
              </ChakraTooltip>
              <ChakraSwitch
                size="md"
                name="enableBuyButton"
                defaultChecked={row.isBuyingEnabled}
                onChange={() => {
                  onToggleSwitch(row);
                }}
              />
              <ChakraButton
                width="40px"
                height="40px"
                justifyContent="center"
                alignItems="center"
                borderRadius="full"
                color="white"
                boxShadow="base"
                background="green.500"
                ms={2}
                onClick={() => {
                  navigate(`/owner/businessDetails/${row.id}`); // Now using navigate directly
                }}
              >
                <Icon size="sm" name="analytics" />
              </ChakraButton>
            </ChakraFlex>
          );
        }
      }
    ];
  }, [data]);

  // The eight columns don't fit below xl (1280px): "Options" ended up off-screen behind a sideways scroll.
  // Same table, fewer columns; hidden values sit under the business name.
  // Column order: 1 Business Name, 2 Name, 3 Email, 4 Phone, 5 Number of licenses, 6 License Price, 7 date, 8 Options.
  //  - tablets / small laptops (md–xl): Business Name, Name, Licenses, Options
  //  - phones (< md): Business Name, Options
  // CSS rather than a JS breakpoint so it follows live resizes/rotation.
  const responsiveTableSx = {
    '@media screen and (max-width: 79.99em)': {
      'th:nth-of-type(3), td:nth-of-type(3), th:nth-of-type(4), td:nth-of-type(4), th:nth-of-type(6), td:nth-of-type(6), th:nth-of-type(7), td:nth-of-type(7)':
        { display: 'none' },
      'th:first-of-type, td:first-of-type': { width: 'auto', minWidth: 0 }
    },
    '@media screen and (max-width: 47.99em)': {
      // Primary column takes the remaining width so the table fills the card.
      'th:first-of-type, td:first-of-type': { width: '100%', minWidth: 0 },
      'th:nth-of-type(2), td:nth-of-type(2), th:nth-of-type(5), td:nth-of-type(5)': { display: 'none' },
      'th:last-of-type, td:last-of-type': { width: '132px', minWidth: 0 }
    }
  };

  return (
    <ChakraBox w="100%" minW={0} overflowX="auto" sx={responsiveTableSx}>
      <Table isPageable={true} isLoading={isLoading} columns={getTableColumns} data={data} />
    </ChakraBox>
  );
};
