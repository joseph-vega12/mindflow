import { v4 as uuidv4 } from 'uuid';
import moment from 'moment';
import React, { FC, useMemo } from 'react';

import { Box as ChakraBox, Button as ChakraButton, Flex as ChakraFlex, Text as ChakraText } from '@chakra-ui/react';
import { Column } from 'react-table';
import { formatTimestamp } from 'lib/utils';
import { toast } from 'react-toastify';
import { useMutation } from 'react-query';
import axios from 'axios';
import generator from 'generate-password';

import { Icon, Table } from 'components/common';

import {
  BusinessApprovalDocumentWithId,
  BusinessApprovalStatus,
  ELicenseStatus,
  ELicenseType,
  License,
  LicenseDocumentWithId
} from 'types';
import { useFirebaseContext } from 'lib/firebase';

const CLOUD_FUNCTION_URL = process.env.REACT_APP_CLOUD_FUNCTIONS_URL;

interface BusinessApprovalsPanelListingProps {
  data?: BusinessApprovalDocumentWithId[];
  isLoading?: boolean;
  refetch: () => void;
}

export const BusinessApprovalsPanelListing: FC<BusinessApprovalsPanelListingProps> = ({ data, refetch }) => {
  const { firestore } = useFirebaseContext();
  const generateTemporaryPassword = () => {
    return generator.generate({
      length: 20,
      numbers: true,
      symbols: true
    });
  };
  const businessApprovalMutation = useMutation(
    async (
      data: Pick<
        BusinessApprovalDocumentWithId,
        | 'id'
        | 'status'
        | 'businessName'
        | 'name'
        | 'email'
        | 'phone'
        | 'orderId'
        | 'provider'
        | 'gatewayResponse'
        | 'quantity'
      >
    ) => {
      const generatedPassword: string = generateTemporaryPassword();

      const firstName = data.name.split(' ').slice(0, -1).join(' ');
      const lastName = data.name.split(' ').slice(-1).join(' ');

      const activateLicenseResponse = await axios.post(`${CLOUD_FUNCTION_URL}/activateSoldLicense`, {
        user: {
          firstName: firstName,
          lastName: lastName,
          name: data.name,
          email: data.email,
          difficultLevel: 'adult',
          testType: 'gmat'
        },
        password: generatedPassword,
        orderId: data.orderId,
        provider: data.provider,
        quantity: data.quantity,
        businessName: data.businessName,
        finished: true
      });
      const approvalResponse = await axios.put(`${CLOUD_FUNCTION_URL}/approveBusiness`, {
        id: data.id,
        status: data.status
      });
      const sendTemporaryPassword = await axios.post(`${CLOUD_FUNCTION_URL}/temporaryPassword`, {
        email: data.email,
        temporaryPassword: generatedPassword
      });

      // Student License Creation under the Business
      const licensesNumber = Array.from(Array(Number(data.quantity)));
      const emptyLicense: License = {
        businessId: activateLicenseResponse.data.businessId,
        status: ELicenseStatus.INACTIVE,
        type: ELicenseType.BUSINESS_STUDENT,
        orderId: '',
        provider: 'manual_sell',
        durationDays: 90,
        purchaseDate: +new Date(),
        timestamp: +new Date()
      };

      const batch = firestore.batch();
      const transactionId = uuidv4();

      const licenses: LicenseDocumentWithId[] = [];
      for (const _ of licensesNumber) {
        const licenseRef = firestore.collection('licenses').doc();
        batch.set(licenseRef, emptyLicense);
        licenses.push({ id: licenseRef.id, ...emptyLicense, orderId: transactionId });
      }

      const licensesCsv = licenses.reduce((prev, license) => {
        const { id, status, type, purchaseDate, activationDate, expirationDate, user } = license;

        const activationLink = `${window.location.origin}/activate-license/${id}`;
        const row = {
          id: id,
          status: status,
          activationLink: activationLink,
          type: type,
          user: user?.firstName ? `${user?.firstName} ${user?.lastName}` : '',
          email: user?.email,
          purchaseDate: moment(purchaseDate).format('MM/DD/YYYY'),
          activationDate: moment(activationDate).format('MM/DD/YYYY'),
          expirationDate: moment(expirationDate).format('MM/DD/YYYY')
        };

        prev.push(row);
        return prev;
      }, []);

      const sendStudentLicenses = await axios.post(`${CLOUD_FUNCTION_URL}/sendBusinessStudentLicenses`, {
        email: data.email,
        licenses: licensesCsv
      });

      await batch.commit();

      return Promise.all([activateLicenseResponse, approvalResponse, sendTemporaryPassword, sendStudentLicenses]);
    },
    {
      onSuccess: () => {
        refetch();
        toast.success('APPROVED');
      },
      onError({ response }: { response: { data: { message: string } } }) {
        toast.error(response?.data?.message ?? 'Unknown error');
      }
    }
  );
  const businessDenyMutation = useMutation(
    async (data: Pick<BusinessApprovalDocumentWithId, 'id' | 'status'>) => {
      const denyLicenseResponse = axios.put(`${CLOUD_FUNCTION_URL}/approveBusiness`, {
        id: data.id,
        status: data.status
      });

      return denyLicenseResponse;
    },
    {
      onSuccess: () => {
        refetch();
        toast.success('REJECTED');
      },
      onError({ response }: { response: { data: { message: string } } }) {
        toast.error(response?.data?.message ?? 'Unknown error');
      }
    }
  );

  const getTableColumns = useMemo<Column<BusinessApprovalDocumentWithId>[]>(() => {
    return [
      {
        id: 'businessName',
        width: '15%',
        Header: 'Name',
        accessor: (row) => {
          // Values of the columns hidden on smaller screens (see `responsiveTableSx`), as a small line under the
          // name: tablets/small laptops (md–xl) miss Email + date; phones (< md) also Status + Number of licenses.
          const details: { key: string; text: React.ReactNode; display: Record<string, string> }[] = [
            { key: 'email', text: row.email, display: { base: 'inline', xl: 'none' } },
            { key: 'status', text: row.status, display: { base: 'inline', md: 'none' } },
            { key: 'quantity', text: `${row.quantity ?? '-'} licenses`, display: { base: 'inline', md: 'none' } },
            {
              key: 'date',
              text: formatTimestamp(row.timestamp, 'MM/DD/YYYY - HH:mm:ss'),
              display: { base: 'inline', xl: 'none' }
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
                {row.businessName}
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
      { width: '15%', Header: 'Email', accessor: 'email' },
      { width: '15%', Header: 'Status', accessor: 'status' },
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
        accessor: 'quantity'
      },
      {
        width: '15%',
        Header: 'date',
        accessor: (row) => {
          return formatTimestamp(row.timestamp, 'MM/DD/YYYY - HH:mm:ss');
        }
      },
      {
        id: 'action',
        width: '10%',
        Header: 'Options',
        accessor: (business) => {
          if (business.status !== BusinessApprovalStatus.PENDING_APPROVAL) {
            return <></>;
          }
          return (
            <ChakraFlex
              alignItems={{ base: 'stretch', md: 'center' }}
              flexDirection={{ base: 'column', md: 'row' }}
              gridGap={{ base: 1, md: 0 }}
            >
              <ChakraButton
                size="sm"
                marginRight={{ base: 0, md: 'sm' }}
                colorScheme="blue"
                borderRadius="sm"
                leftIcon={<Icon size="sm" name="check" />}
                onClick={() =>
                  businessApprovalMutation.mutate({
                    id: business.id,
                    status: BusinessApprovalStatus.APPROVED,
                    businessName: business.businessName,
                    email: business.email,
                    name: business.name,
                    orderId: business.orderId,
                    provider: business.provider,
                    gatewayResponse: business.gatewayResponse,
                    quantity: business.quantity,
                    phone: business.phone
                  })
                }
              >
                Approve
              </ChakraButton>
              <ChakraButton
                size="sm"
                borderRadius="sm"
                colorScheme="red"
                leftIcon={<Icon size="sm" name="not-allowed" />}
                onClick={() =>
                  businessDenyMutation.mutate({ id: business.id, status: BusinessApprovalStatus.REJECTED })
                }
              >
                Deny
              </ChakraButton>
            </ChakraFlex>
          );
        }
      }
    ];
  }, [data]);

  // The six columns only fit from xl (1280px); below that "Options" (Approve / Deny) ended up off-screen behind a
  // sideways scroll. Same table, fewer columns; hidden values sit under the name.
  // Column order: 1 Name, 2 Email, 3 Status, 4 Number of licenses, 5 date, 6 Options.
  //  - tablets / small laptops (md–xl): Name, Status, Licenses, Options
  //  - phones (< md): Name, Options (buttons stacked)
  // CSS rather than a JS breakpoint so it follows live resizes/rotation.
  const responsiveTableSx = {
    '@media screen and (max-width: 79.99em)': {
      'th:nth-of-type(2), td:nth-of-type(2), th:nth-of-type(5), td:nth-of-type(5)': { display: 'none' },
      'th:first-of-type, td:first-of-type': { width: 'auto', minWidth: 0 },
      // Room for Approve + Deny side by side (the cell clips its content).
      'th:last-of-type, td:last-of-type': { width: '210px', minWidth: '210px' }
    },
    '@media screen and (max-width: 47.99em)': {
      // Primary column takes the remaining width so the table fills the card.
      'th:first-of-type, td:first-of-type': { width: '100%', minWidth: 0 },
      'th:nth-of-type(3), td:nth-of-type(3), th:nth-of-type(4), td:nth-of-type(4)': { display: 'none' },
      'th:last-of-type, td:last-of-type': { width: '124px', minWidth: '124px' }
    }
  };

  return (
    <ChakraBox w="100%" minW={0} overflowX="auto" sx={responsiveTableSx}>
      <Table isPageable={true} isLoading={businessApprovalMutation.isLoading} columns={getTableColumns} data={data} />
    </ChakraBox>
  );
};
