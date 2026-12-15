import React, { FC, ReactNode, useMemo } from 'react';

import {
  Avatar as ChakraAvatar,
  AvatarBadge as ChakraAvatarBadge,
  Box as ChakraBox,
  Button as ChakraButton,
  Flex as ChakraFlex,
  Grid as ChakraGrid,
  Text as ChakraText
} from '@chakra-ui/react';

import { get } from 'lodash';
import { useNavigate } from 'react-router-dom';
import { useFormContext } from 'react-hook-form';

import { formatTimestamp } from 'lib/utils';

import { Icon, Table } from 'components/common';
import { UserDetailsWithId } from 'types';

// One "label value" pair of the grey summary line; kept on one line so the line only breaks between pairs.
const Nowrap: FC<{ children: ReactNode }> = ({ children }) => (
  <ChakraBox as="span" whiteSpace="nowrap">
    {children}
  </ChakraBox>
);

// Phones: one desktop column as a "label over value" cell of the grid under the student's name.
const PhoneField: FC<{ label: string; children: ReactNode }> = ({ label, children }) => (
  <ChakraBox minW={0}>
    <ChakraText fontSize="xs" color="gray.500" isTruncated>
      {label}
    </ChakraText>
    <ChakraBox fontSize="sm" isTruncated>
      {children}
    </ChakraBox>
  </ChakraBox>
);

interface Props {
  students: UserDetailsWithId[];
  isLoading: boolean;
}

export const StudentsPanelListing: FC<Props> = ({ students, isLoading }) => {
  const navigate = useNavigate();
  const showCleverOnly = useFormContext()?.watch?.('showCleverStudents') === true;

  const getTableColumns = useMemo(() => {
    const renderAction = (row: UserDetailsWithId) => (
      <ChakraButton
        width="40px"
        height="40px"
        minW="40px"
        justifyContent="center"
        alignItems="center"
        borderRadius="full"
        color="white"
        boxShadow="base"
        background="green.500"
        onClick={() => navigate(`/owner/students/${row.id}`)}
      >
        <Icon size="sm" name="analytics" />
      </ChakraButton>
    );

    const baseColumns = [
      {
        width: '10%',
        Header: 'Student',
        id: 'name',
        accessor: (row: UserDetailsWithId) => {
          const displayName =
            row.firstName != null && row.lastName != null
              ? `${row.firstName} ${row.lastName}`.trim()
              : row.cleverUserId ?? '—';
          const firstSpeed = get(row, ['activity', 'stats', 'wordSpeed', 'firstWordSpeed'], '-');
          const bestSpeed = get(row, ['activity', 'stats', 'wordSpeed', 'bestWordSpeed'], '-');
          const averageSpeed = Math.floor(get(row, ['activity', 'stats', 'wordSpeed', 'averageWordSpeed'], 0));
          const lastSeen = get(row, ['lastSeen']) ? formatTimestamp(get(row, ['lastSeen'])) : '-';
          const startDate = get(row, ['license', 'activationDate'])
            ? formatTimestamp(get(row, ['license', 'activationDate']))
            : '-';
          const expirationDate = get(row, ['license', 'expirationDate'])
            ? formatTimestamp(get(row, ['license', 'expirationDate']))
            : '-';

          const blueValue = (value: ReactNode) => (
            <ChakraText as="span" color="blue.500" fontWeight="bold">
              {value}
            </ChakraText>
          );

          return (
            // The table wraps each cell in a flex row; on phones this box fills it so the grid spans the row.
            <ChakraBox minW={0} flex={{ base: 1, md: 'initial' }}>
              <ChakraFlex gridGap="md" alignItems="center" minW={0}>
                <ChakraAvatar size="sm" src={row.picture}>
                  <ChakraAvatarBadge bottom="25px" boxSize="0.8rem" bg="green.500" />
                </ChakraAvatar>
                <ChakraFlex flexDirection="column" minW={0} flex={{ base: 1, xl: 'initial' }}>
                  {/* Below xl: zero intrinsic width (but full column width) so a long name / Clever id truncates
                      instead of pushing the table wider than the screen. */}
                  <ChakraText
                    isTruncated
                    color="gray.600"
                    maxW={{ base: 0, xl: 'none' }}
                    minW={{ base: '100%', xl: 'auto' }}
                  >
                    {displayName || '—'}
                  </ChakraText>
                  {/* Tablets / small laptops (md–xl): values of the columns hidden there, as a small grey line. */}
                  <ChakraText
                    display={{ base: 'none', md: 'block', xl: 'none' }}
                    fontSize="xs"
                    color="gray.500"
                    mt={0.5}
                    whiteSpace="normal"
                  >
                    {showCleverOnly && (
                      <>
                        <ChakraBox as="span" wordBreak="break-all">
                          District ID {row.schoolName ?? '—'}
                        </ChakraBox>
                        &nbsp;·{' '}
                      </>
                    )}
                    <Nowrap>1st Speed {firstSpeed}</Nowrap>&nbsp;· <Nowrap>Avg. Speed {averageSpeed}</Nowrap>&nbsp;·{' '}
                    <Nowrap>Start {startDate}</Nowrap>&nbsp;· <Nowrap>Exp. {expirationDate}</Nowrap>
                  </ChakraText>
                </ChakraFlex>
                {/* Phones: the Action column is hidden, so its button sits at the end of the name row. */}
                <ChakraBox display={{ base: 'block', md: 'none' }}>{renderAction(row)}</ChakraBox>
              </ChakraFlex>
              {/* Phones: the tablet table's columns, labelled, in one compact row under the name. The other values
                  are on the student's page (the action button). */}
              <ChakraGrid
                display={{ base: 'grid', md: 'none' }}
                gridTemplateColumns={`${showCleverOnly ? 'minmax(0, 1.2fr) ' : ''}minmax(0, 0.7fr) minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.3fr)`}
                columnGap={2}
                mt={2}
              >
                {showCleverOnly && <PhoneField label="District ID">{row.schoolName ?? '—'}</PhoneField>}
                <PhoneField label="Level">
                  <ChakraText as="span" fontWeight="bold" color="orange.500">
                    {row.level ?? '-'}
                  </ChakraText>
                </PhoneField>
                <PhoneField label="Program">
                  <ChakraText as="span" color="gray.600">
                    {row.testType ?? '-'}
                  </ChakraText>
                </PhoneField>
                <PhoneField label="Best Speed">{blueValue(bestSpeed)}</PhoneField>
                <PhoneField label="Last seen">{blueValue(lastSeen)}</PhoneField>
              </ChakraGrid>
            </ChakraBox>
          );
        }
      },
      ...(showCleverOnly
        ? [
            {
              width: '10%',
              Header: 'District ID',
              id: 'districtId',
              accessor: (row: UserDetailsWithId) => (
                <ChakraText isTruncated color="gray.600">
                  {row.schoolName ?? '—'}
                </ChakraText>
              )
            }
          ]
        : []),
      {
        width: '10%',
        Header: 'Level',
        id: 'level',
        accessor: (row: UserDetailsWithId) => (
          <ChakraText fontWeight="bold" color="orange.500" as="span">
            {row.level}
          </ChakraText>
        )
      },
      { width: '10%', Header: 'Program', id: 'program', accessor: 'testType' },
      {
        width: '10%',
        Header: '1st Speed',
        id: 'firstSpeed',
        accessor: (row: UserDetailsWithId) => (
          <ChakraText color="blue.500" fontWeight="bold">
            {get(row, ['activity', 'stats', 'wordSpeed', 'firstWordSpeed'], '-')}
          </ChakraText>
        )
      },
      {
        width: '10%',
        Header: 'Best Speed',
        id: 'bestSepeed',
        accessor: (row: UserDetailsWithId) => (
          <ChakraText color="blue.500" fontWeight="bold">
            {get(row, ['activity', 'stats', 'wordSpeed', 'bestWordSpeed'], '-')}
          </ChakraText>
        )
      },
      {
        width: '10%',
        Header: 'Average Speed',
        id: 'averageSpeed',
        accessor: (row: UserDetailsWithId) => (
          <ChakraText color="blue.500" fontWeight="bold">
            {Math.floor(get(row, ['activity', 'stats', 'wordSpeed', 'averageWordSpeed'], 0))}
          </ChakraText>
        )
      },
      {
        width: '10%',
        Header: 'Start Date',
        id: 'startDate',
        accessor: (row: UserDetailsWithId) => (
          <ChakraText color="blue.500" fontWeight="bold">
            {get(row, ['license', 'activationDate']) ? formatTimestamp(get(row, ['license', 'activationDate'])) : '-'}
          </ChakraText>
        )
      },
      {
        width: '10%',
        Header: 'Expiration Date',
        id: 'expirationDate',
        accessor: (row: UserDetailsWithId) => (
          <ChakraText color="blue.500" fontWeight="bold">
            {get(row, ['license', 'expirationDate']) ? formatTimestamp(get(row, ['license', 'expirationDate'])) : '-'}
          </ChakraText>
        )
      },
      {
        width: '10%',
        Header: 'Last seen',
        id: 'lastSeen',
        accessor: (row: UserDetailsWithId) => (
          <ChakraText color="blue.500" fontWeight="bold">
            {get(row, ['lastSeen']) ? formatTimestamp(get(row, ['lastSeen'])) : '-'}
          </ChakraText>
        )
      },
      {
        width: '10%',
        Header: 'Action',
        id: 'action',
        accessor: (row: UserDetailsWithId) => (
          <ChakraFlex alignItems="center" justifyContent="center">
            {renderAction(row)}
          </ChakraFlex>
        )
      }
    ];
    return baseColumns;
  }, [students, showCleverOnly]);

  // Same table on every size; below xl the lesser columns are hidden with CSS and their values are shown as a
  // small grey line under the student's name instead (CSS rather than a JS breakpoint so it follows live resizes).
  //  - tablets / small laptops (< xl): Student, Level, Program, Best Speed, Last seen, Action
  //  - phones (< md): Student only — the action button and a labelled grid of all the columns are inside it
  // Selectors are built from the column ids because the Clever view inserts "District ID" as the 2nd column.
  const responsiveTableSx = useMemo(() => {
    const ids = getTableColumns.map((column) => column.id);
    const selectorFor = (hiddenIds: string[]) =>
      hiddenIds
        .map((id) => ids.indexOf(id) + 1)
        .filter((n) => n > 0)
        .map((n) => `th:nth-of-type(${n}), td:nth-of-type(${n})`)
        .join(', ');

    return {
      '@media screen and (max-width: 79.99em)': {
        [selectorFor(['districtId', 'firstSpeed', 'averageSpeed', 'startDate', 'expirationDate'])]: { display: 'none' },
        'th:first-of-type, td:first-of-type': { width: 'auto', minWidth: 0 }
      },
      '@media screen and (max-width: 47.99em)': {
        [selectorFor(['level', 'program', 'bestSepeed', 'lastSeen', 'action'])]: { display: 'none' },
        // The shared table is display:block, so its rows only grow as wide as their content; with the single
        // Student column that left the list half-width on wider phones. A real full-width table fixes that.
        table: { display: 'table', width: '100%' }
      }
    };
  }, [getTableColumns]);

  return (
    // Flex column like the parent, so the inline-block table gets no line-box gap under it (desktop unchanged).
    <ChakraBox display="flex" flexDirection="column" w="100%" minW={0} sx={responsiveTableSx}>
      {/* @ts-ignore */}
      <Table isPageable={true} isLoading={isLoading} columns={getTableColumns} data={students} />
    </ChakraBox>
  );
};
