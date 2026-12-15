import React, { FC, useState, useEffect } from 'react';

import {
  Flex as ChakraFlex,
  Heading as ChakraHeading,
  Input as ChakraInput,
  InputGroup as ChakraInputGroup,
  InputLeftAddon as ChakraInputLeftAddon,
  InputRightElement as ChakraInputRightElement,
  Text as ChakraText,
  Button as ChakraButton,
  Select as ChakraSelect,
  useDisclosure
} from '@chakra-ui/react';
import { useFormContext } from 'react-hook-form';
import { testTypeOptions, UserDetails, UserDetailsWithId, whereDidYouHearAboutUsOptions } from 'types';

import { Icon } from 'components/common';
import { DateRangeFacet, FacetFilter, FacetOption } from 'components/Pages/Owner/FacetFilter';

interface Props {
  students: UserDetailsWithId[];
  uniqueDistrictIds?: string[];
  showCleverOnly?: boolean;
}

export const StudentsPanelFilters: FC<Props> = ({ students, uniqueDistrictIds = [], showCleverOnly = false }) => {
  const form = useFormContext();
  const filterDifficultLevels = ['adult', 'college', 'high_school', 'middle_school'];

  const districtOptions: FacetOption[] = uniqueDistrictIds.map((id) => ({ value: id, label: id }));
  const lastSeenStart: string = form.watch('cleverLastSeenStart') || '';
  const lastSeenEnd: string = form.watch('cleverLastSeenEnd') || '';

  const studentFacets: { name: string; label: string; options: FacetOption[] }[] = [
    { name: 'difficultLevel', label: 'Level', options: filterDifficultLevels.map((value) => ({ value, label: value })) },
    {
      name: 'testType',
      label: 'Test',
      options: Object.entries(testTypeOptions).map(([value, label]) => ({ value, label: String(label) }))
    },
    {
      name: 'whereDidYouHearAboutUs',
      label: 'From',
      options: Object.entries(whereDidYouHearAboutUsOptions).map(([value, label]) => ({ value, label: String(label) }))
    }
  ];

  return (
    <>
      <ChakraFlex
        width="100%"
        marginBottom="lg"
        justifyContent="space-between"
        // Phones stack like tablets (heading above the toggle + total); from lg it is the same single row.
        flexDirection={{ base: 'column', lg: 'row' }}
      >
        <ChakraFlex width="100%" alignItems="center">
          <ChakraHeading fontSize="md" marginRight="md" whiteSpace="nowrap" textStyle="title-with-border-bottom">
            Data Display Filters
          </ChakraHeading>
        </ChakraFlex>
        <ChakraFlex width="100%" alignItems="center" justifyContent={{ base: 'space-between', lg: 'flex-end' }}>
          <ChakraFlex alignItems="center" gridGap="md">
            <ChakraButton
              size="sm"
              colorScheme={!showCleverOnly ? 'blue' : 'gray'}
              variant={!showCleverOnly ? 'solid' : 'outline'}
              onClick={() => {
                form.setValue('showCleverStudents', !showCleverOnly);
                if (showCleverOnly) {
                  form.setValue('districtIdFilter', '');
                  form.setValue('cleverLastSeenStart', '');
                  form.setValue('cleverLastSeenEnd', '');
                }
              }}
            >
              {!showCleverOnly ? 'Show Clever students' : 'Show students'}
            </ChakraButton>
            <ChakraFlex alignItems="center">
              <ChakraText color="blue.500" marginRight="sm" fontSize="5xl">
                {students?.length ?? '-'}
              </ChakraText>
              <ChakraFlex color="gray.600" flexDirection="column">
                <ChakraText fontSize="md">Total</ChakraText>
                <ChakraText fontSize="md">Students</ChakraText>
              </ChakraFlex>
            </ChakraFlex>
          </ChakraFlex>
        </ChakraFlex>
      </ChakraFlex>
      {/* Below xl the inputs stack full width (phones and small laptops too, as on tablets — in one row at
          992–1279px the selects were squeezed to "No Fi…"); from xl it is the same single row. */}
      <ChakraFlex width="100%" gridColumnGap="md" flexDirection={{ base: 'column', xl: 'row' }}>
        <ChakraInputGroup marginBottom="md">
          <ChakraInput name="searchStudents" placeholder="Search Students" borderRadius="sm" {...form.register('searchStudents')} />
          <ChakraInputRightElement>
            <Icon size="sm" borderColor="gray.500" name="search" />
          </ChakraInputRightElement>
        </ChakraInputGroup>

        {/* Below xl (not Clever view): Level, Test and From as compact filter buttons in one row, each opening a
            short pick-one list. They set the same form fields as the dropdowns, which are the desktop (xl+) row. */}
        {/* Clever view, below xl: District ID as a pick-one button and Last seen as a button opening the two dates. */}
        {showCleverOnly && (
          <ChakraFlex display={{ base: 'flex', xl: 'none' }} flexWrap="wrap" gap={2} marginBottom="md">
            <FacetFilter
              single
              label="District ID"
              options={districtOptions}
              value={districtOptions.filter(({ value }) => value === form.watch('districtIdFilter'))}
              onChange={(picked) => form.setValue('districtIdFilter', picked[0]?.value ?? '', { shouldDirty: true })}
            />
            <DateRangeFacet
              label="Last seen"
              start={lastSeenStart}
              end={lastSeenEnd}
              onChange={(start, end) => {
                form.setValue('cleverLastSeenStart', start, { shouldDirty: true });
                form.setValue('cleverLastSeenEnd', end, { shouldDirty: true });
              }}
            />
          </ChakraFlex>
        )}
        {!showCleverOnly && (
          <ChakraFlex display={{ base: 'flex', xl: 'none' }} flexWrap="wrap" gap={2} marginBottom="md">
            {studentFacets.map(({ name, label, options }) => (
              <FacetFilter
                key={name}
                single
                label={label}
                options={options}
                value={options.filter(({ value }) => value === form.watch(name))}
                onChange={(picked) => form.setValue(name, picked[0]?.value ?? '', { shouldDirty: true })}
              />
            ))}
          </ChakraFlex>
        )}

        {showCleverOnly ? (
          <ChakraFlex display={{ base: 'none', xl: 'flex' }} width="100%" gridColumnGap="md">
            <ChakraInputGroup marginBottom="md">
              <ChakraInputLeftAddon
                width="100px"
                color="white"
                fontWeight="normal"
                background="gray.500"
                borderLeftRadius="sm"
              >
                District ID
              </ChakraInputLeftAddon>
              <ChakraSelect
                borderLeftRadius="none"
                borderRightRadius="sm"
                name="districtIdFilter"
                {...form.register('districtIdFilter')}
              >
                <option value="">No Filter</option>
                {uniqueDistrictIds.map((id) => (
                  <option value={id} key={id}>
                    {id}
                  </option>
                ))}
              </ChakraSelect>
            </ChakraInputGroup>
            <ChakraInputGroup marginBottom="md">
              <ChakraInputLeftAddon
                width="120px"
                color="white"
                fontWeight="normal"
                background="gray.500"
                borderLeftRadius="sm"
              >
                Last seen
              </ChakraInputLeftAddon>
              <ChakraFlex width="100%" minWidth="0px">
                <ChakraInput
                  type="date"
                  borderRadius="none"
                  name="cleverLastSeenStart"
                  {...form.register('cleverLastSeenStart')}
                />
                <ChakraInput
                  type="date"
                  borderLeftRadius="none"
                  borderRadius="sm"
                  name="cleverLastSeenEnd"
                  {...form.register('cleverLastSeenEnd')}
                />
              </ChakraFlex>
            </ChakraInputGroup>
          </ChakraFlex>
        ) : (
          <ChakraFlex display={{ base: 'none', xl: 'flex' }} width="100%" gridColumnGap="md">
            <ChakraInputGroup marginBottom="md">
              <ChakraInputLeftAddon
                width="100px"
                color="white"
                fontWeight="normal"
                background="gray.500"
                borderLeftRadius="sm"
              >
                Level
              </ChakraInputLeftAddon>
              <ChakraSelect borderLeftRadius="none" borderRightRadius="sm" name="difficultLevel" {...form.register('difficultLevel')}>
                <option value="">No Filter</option>
                {filterDifficultLevels.map((value, idx) => (
                  <option value={value} key={idx}>
                    {value}
                  </option>
                ))}
              </ChakraSelect>
            </ChakraInputGroup>
            <ChakraInputGroup marginBottom="md">
              <ChakraInputLeftAddon
                width="100px"
                color="white"
                fontWeight="normal"
                background="gray.500"
                borderLeftRadius="sm"
              >
                Test
              </ChakraInputLeftAddon>
              <ChakraSelect borderLeftRadius="none" borderRightRadius="sm" name="testType" {...form.register('testType')}>
                <option value="">No Filter</option>
                {Object.entries(testTypeOptions).map(([key, value]) => (
                  <option value={key} key={key}>
                    {value}
                  </option>
                ))}
              </ChakraSelect>
            </ChakraInputGroup>
            <ChakraInputGroup marginBottom="md">
              <ChakraInputLeftAddon
                width="100px"
                color="white"
                fontWeight="normal"
                background="gray.500"
                borderLeftRadius="sm"
              >
                From
              </ChakraInputLeftAddon>
              <ChakraSelect
                name="whereDidYouHearAboutUs"
                borderLeftRadius="none"
                borderRightRadius="sm"
                {...form.register('whereDidYouHearAboutUs')}
              >
                <option value="">No Filter</option>
                {Object.entries(whereDidYouHearAboutUsOptions).map(([key, value]) => (
                  <option value={key} key={key}>
                    {value}
                  </option>
                ))}
              </ChakraSelect>
            </ChakraInputGroup>
          </ChakraFlex>
        )}
      </ChakraFlex>
    </>
  );
};
