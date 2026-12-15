import React, { FC } from 'react';

import {
  Badge,
  Box,
  Button,
  Checkbox,
  Divider,
  Input,
  Popover,
  PopoverBody,
  PopoverContent,
  PopoverFooter,
  PopoverTrigger,
  Portal,
  Radio,
  RadioGroup,
  Stack,
  Text
} from '@chakra-ui/react';
import { MdAddCircleOutline } from 'react-icons/md';

export interface FacetOption {
  value: string;
  label: string;
}

interface FacetFilterProps {
  label: string;
  options: FacetOption[];
  value?: FacetOption[] | null;
  onChange: (value: FacetOption[]) => void;
  /** Pick one option at most (radio list) instead of several (checklist). */
  single?: boolean;
}

/**
 * Compact filter button for small screens: shows the facet name (and what's selected) and opens a small checklist
 * popover. Produces the same `{ value, label }[]` shape the dashboards already read from the filter form.
 */
export const FacetFilter: FC<FacetFilterProps> = ({ label, options, value, onChange, single = false }) => {
  const selected = Array.isArray(value) ? value : [];
  const isSelected = (option: FacetOption) => selected.some(({ value: v }) => v === option.value);

  const toggle = (option: FacetOption) =>
    onChange(isSelected(option) ? selected.filter(({ value: v }) => v !== option.value) : [...selected, option]);

  return (
    <Popover placement="bottom-start" isLazy>
      <PopoverTrigger>
        <Button
          size="sm"
          variant="outline"
          borderStyle="dashed"
          borderColor="gray.300"
          color="blue.500"
          fontWeight="semibold"
          leftIcon={<MdAddCircleOutline size={16} />}
          maxW="100%"
          minW={0}
        >
          <Text as="span" isTruncated>
            {label}
          </Text>
          {selected.length > 0 && (
            <>
              <Divider orientation="vertical" h="16px" mx={2} borderColor="gray.300" />
              <Badge colorScheme="blue" variant="subtle" borderRadius="sm" textTransform="none" fontWeight="semibold">
                {selected.length === 1 ? selected[0].label : `${selected.length} selected`}
              </Badge>
            </>
          )}
        </Button>
      </PopoverTrigger>
      <Portal>
        <PopoverContent w="240px" maxW="calc(100vw - 2rem)" _focus={{ boxShadow: 'lg' }} boxShadow="lg">
          <PopoverBody maxH="280px" overflowY="auto" py={3}>
            {options.length === 0 ? (
              <Text fontSize="sm" color="gray.500">
                No options
              </Text>
            ) : single ? (
              <RadioGroup
                value={selected[0]?.value ?? ''}
                onChange={(v) => onChange(options.filter((option) => option.value === v))}
              >
                <Stack spacing={2}>
                  {options.map((option) => (
                    <Radio key={option.value} value={option.value}>
                      <Text as="span" fontSize="sm">
                        {option.label}
                      </Text>
                    </Radio>
                  ))}
                </Stack>
              </RadioGroup>
            ) : (
              <Stack spacing={2}>
                {options.map((option) => (
                  <Checkbox key={option.value} isChecked={isSelected(option)} onChange={() => toggle(option)}>
                    <Text as="span" fontSize="sm">
                      {option.label}
                    </Text>
                  </Checkbox>
                ))}
              </Stack>
            )}
          </PopoverBody>
          {selected.length > 0 && (
            <PopoverFooter p={1}>
              <Box textAlign="center">
                <Button size="sm" variant="ghost" w="100%" onClick={() => onChange([])}>
                  {single ? 'Clear filter' : 'Clear filters'}
                </Button>
              </Box>
            </PopoverFooter>
          )}
        </PopoverContent>
      </Portal>
    </Popover>
  );
};

interface DateRangeFacetProps {
  label: string;
  start?: string;
  end?: string;
  onChange: (start: string, end: string) => void;
}

/** Same compact button for a From / To date range (yyyy-mm-dd strings); the button shows the range once set. */
export const DateRangeFacet: FC<DateRangeFacetProps> = ({ label, start = '', end = '', onChange }) => {
  const isSet = Boolean(start || end);

  return (
    <Popover placement="bottom-start" isLazy>
      <PopoverTrigger>
        <Button
          size="sm"
          variant="outline"
          borderStyle="dashed"
          borderColor="gray.300"
          color="blue.500"
          fontWeight="semibold"
          leftIcon={<MdAddCircleOutline size={16} />}
          maxW="100%"
          minW={0}
        >
          <Text as="span" isTruncated>
            {label}
          </Text>
          {isSet && (
            <>
              <Divider orientation="vertical" h="16px" mx={2} borderColor="gray.300" />
              <Badge colorScheme="blue" variant="subtle" borderRadius="sm" textTransform="none" fontWeight="semibold">
                {start || '…'} – {end || '…'}
              </Badge>
            </>
          )}
        </Button>
      </PopoverTrigger>
      <Portal>
        <PopoverContent w="260px" maxW="calc(100vw - 2rem)" boxShadow="lg" _focus={{ boxShadow: 'lg' }}>
          <PopoverBody>
            <Text fontSize="sm" color="gray.500" mb={1}>
              From
            </Text>
            <Input type="date" size="sm" mb={3} value={start} onChange={(e) => onChange(e.target.value, end)} />
            <Text fontSize="sm" color="gray.500" mb={1}>
              To
            </Text>
            <Input type="date" size="sm" value={end} onChange={(e) => onChange(start, e.target.value)} />
          </PopoverBody>
          {isSet && (
            <PopoverFooter p={1}>
              <Button size="sm" variant="ghost" w="100%" onClick={() => onChange('', '')}>
                Clear filter
              </Button>
            </PopoverFooter>
          )}
        </PopoverContent>
      </Portal>
    </Popover>
  );
};
