import React, { FC } from 'react';

import { Box, BoxProps, Flex, Progress, Text } from '@chakra-ui/react';
import { compact, isNumber, flatten } from 'lodash';

import { DiagnosticRequirements, IconName } from 'types';
import { useTestResultList } from 'lib/firebase';

import { Icon } from 'components/common';

interface Props extends BoxProps {
  requirements: DiagnosticRequirements;
  /** Phones/tablets: tight rows with a "N more to go" hint, sized for the compact cards. */
  variant?: 'default' | 'compact';
}

export const DiagnosticCardRequirements: FC<Props> = ({ requirements, variant = 'default', ...rest }) => {
  const speedTestResults = useTestResultList(['speed-read']);
  const practiceResults = useTestResultList(['practice']);
  const brainEyeResults = useTestResultList(['brain-eye-coordination']);

  const requirementsLenght = compact(flatten(Object.values(requirements))).length;

  if (!requirementsLenght) {
    return null;
  }

  if (variant === 'compact') {
    return (
      <Box {...rest}>
        <Text color="gray.600" fontSize="sm" mb={1}>
          Complete these tasks to unlock this test:
        </Text>

        {isNumber(requirements.practice) && requirements.practice > 0 && (
          <CompactRequirement
            label="Practice activities"
            value={practiceResults.length}
            requirementNumber={requirements.practice}
            icon="book"
          />
        )}

        {isNumber(requirements['speed-read']) && requirements['speed-read'] > 0 && (
          <CompactRequirement
            label="Speed read activities"
            value={speedTestResults.length}
            requirementNumber={requirements['speed-read']}
            icon="speed-read"
          />
        )}
      </Box>
    );
  }

  return (
    <Box {...rest}>
      <Box px="md" py="lg" borderBottom="sm" borderColor="gray.500">
        <Text color="gray.400" fontSize="sm">
          Complete the tasks below to unlock this diagnostic test
        </Text>
      </Box>

      <Box>
        {isNumber(requirements.practice) && requirements.practice > 0 && (
          <Requirement
            label={`Complete ${requirements.practice} practice activities`}
            value={practiceResults.length}
            requirementNumber={requirements.practice}
            icon="book"
          />
        )}

        {isNumber(requirements['speed-read']) && requirements['speed-read'] > 0 && (
          <Requirement
            label={`Complete ${requirements['speed-read']} speed read activities`}
            value={speedTestResults.length}
            requirementNumber={requirements['speed-read']}
            icon="speed-read"
          />
        )}
      </Box>
    </Box>
  );
};

interface RequirementProps extends BoxProps {
  label: string;
  icon: IconName;
  value: number;
  requirementNumber: number;
}

export const Requirement: FC<RequirementProps> = ({ label, icon, value, requirementNumber, ...rest }) => {
  const requirementSatisfied = value >= requirementNumber;

  return (
    <Box fontSize="sm" p="md" borderBottom="sm" borderColor="gray.500" {...rest}>
      <Text mb="sm" fontSize="sm">
        {label}
      </Text>

      <Flex justifyContent="space-evenly">
        <Icon name={icon} color={requirementSatisfied ? 'green.700' : 'teal.700'} />

        <Flex alignItems="center" width="90%" ml="md">
          <Progress
            width="90%"
            size="sm"
            value={value}
            max={requirementNumber}
            borderRadius="md"
            colorScheme={requirementSatisfied ? 'green' : 'teal'}
          />
          {requirementSatisfied ? (
            <Icon name="check-circle" color="green.500" size="sm" mx="md" />
          ) : (
            <Text width="20%" pl={2} fontSize="xs" fontWeight="light" m={0}>
              {value}/{requirementNumber}
            </Text>
          )}
        </Flex>
      </Flex>
    </Box>
  );
};

/** One requirement as a tight row: icon, label and count on one line, progress bar and "N more to go" below. */
const CompactRequirement: FC<Omit<RequirementProps, keyof BoxProps>> = ({ label, icon, value, requirementNumber }) => {
  const done = Math.min(value, requirementNumber);
  const remaining = requirementNumber - done;
  const satisfied = remaining === 0;

  return (
    <Box py={2} borderTopWidth="1px" borderColor="gray.100" _first={{ borderTopWidth: 0 }}>
      <Flex align="center" gap={2} minW={0}>
        <Icon name={icon} size="sm" color={satisfied ? 'green.600' : 'teal.700'} flexShrink={0} />
        <Text flex="1" minW={0} fontSize="sm" fontWeight="500" color="gray.700" noOfLines={1}>
          {label}
        </Text>
        {satisfied ? (
          <Icon name="check-circle" color="green.500" size="sm" flexShrink={0} />
        ) : (
          <Text fontSize="sm" fontWeight="600" color="gray.700" flexShrink={0}>
            {done}/{requirementNumber}
          </Text>
        )}
      </Flex>
      <Progress
        mt={1.5}
        size="sm"
        value={done}
        max={requirementNumber}
        borderRadius="md"
        colorScheme={satisfied ? 'green' : 'teal'}
        aria-label={`${label}: ${done} of ${requirementNumber}`}
      />
      <Text mt={1} fontSize="xs" color={satisfied ? 'green.600' : 'gray.500'}>
        {satisfied ? 'Done' : `${remaining} more to go`}
      </Text>
    </Box>
  );
};
