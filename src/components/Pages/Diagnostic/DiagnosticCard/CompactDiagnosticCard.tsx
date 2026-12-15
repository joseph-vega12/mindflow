import React, { FC, ReactNode } from 'react';
import { Box, Button, CircularProgress, CircularProgressLabel, Flex, Text } from '@chakra-ui/react';

import { DiagnosticResultDocumentWithId } from 'types';
import { Icon, Timer } from 'components/common';

// Compact diagnostic cards for phones and tablets (below lg). Same information as the desktop cards,
// always visible (no expand/collapse): a full-width status header, then the card body.

type HeaderStatus = 'completed' | 'available' | 'locked';

const HEADER_SCHEME: Record<HeaderStatus, string> = {
  completed: 'green',
  available: 'orange',
  locked: 'gray'
};

interface CompactCardShellProps {
  name: string;
  status: HeaderStatus;
  /** Clickable header for an available test; omitted for completed/locked. */
  onHeaderClick?: () => void;
  isHeaderDisabled?: boolean;
  children?: ReactNode;
}

export const CompactCardShell: FC<CompactCardShellProps> = ({
  name,
  status,
  onHeaderClick,
  isHeaderDisabled,
  children
}) => (
  <Box
    bg="white"
    boxShadow="md"
    borderRadius="sm"
    p={3}
    w="100%"
    h="100%"
    minW={0}
    display="flex"
    flexDirection="column"
  >
    <Button
      size="sm"
      w="100%"
      variant="solid"
      colorScheme={HEADER_SCHEME[status]}
      isDisabled={isHeaderDisabled}
      onClick={onHeaderClick}
      // Completed headers are labels, not actions.
      pointerEvents={status === 'completed' ? 'none' : undefined}
      whiteSpace="normal"
      h="auto"
      minH={8}
      py={1.5}
    >
      {status === 'locked' && <Icon name="lock" size="sm" color="gray.500" mr={2} flexShrink={0} />}
      {status === 'available' && <Icon name="unlock" size="sm" color="white" mr={2} flexShrink={0} />}
      <Text as="span" noOfLines={2} fontSize="sm">
        {name}
      </Text>
    </Button>

    {children}
  </Box>
);

/** Small score ring on the left, time and correct answers on the right, full-width "Check result" below. */
export const CompactResultBody: FC<{ result: DiagnosticResultDocumentWithId; onCheckResult: () => void }> = ({
  result,
  onCheckResult
}) => {
  const details = result.result;

  return (
    <>
      <Flex align="center" gap={4} mt={3} minW={0}>
        <CircularProgress
          value={details?.scorePercentage ?? 0}
          color="green.300"
          size="64px"
          thickness="10px"
          flexShrink={0}
          aria-label="Your score"
        >
          <CircularProgressLabel fontSize="sm" fontWeight="600">
            {details?.scorePercentage ?? 0}%
          </CircularProgressLabel>
        </CircularProgress>

        <Box flex="1" minW={0} fontSize="sm">
          <Flex justify="space-between" gap={2} py={1} borderBottomWidth="1px" borderColor="gray.100">
            <Text color="gray.500">Total time</Text>
            <Timer time={details?.totalTime ?? 0} fontSize="sm" />
          </Flex>
          <Flex justify="space-between" gap={2} py={1}>
            <Text color="gray.500">Correct answers</Text>
            <Text fontWeight="600" color="gray.700">
              {details?.totalScore ?? 0}/{details?.totalOfQuestions ?? 0}
            </Text>
          </Flex>
        </Box>
      </Flex>

      {/* mt="auto" pins the button to the bottom so side-by-side cards on tablets line up. */}
      <Box mt="auto" pt={3}>
        <Button variant="outline" colorScheme="blue" size="sm" w="100%" onClick={onCheckResult}>
          Check result
        </Button>
      </Box>
    </>
  );
};

export const CompactLockedNote: FC = () => (
  <Text color="gray.500" fontSize="sm" mt={2} textAlign="center">
    Finish the previous test to unlock.
  </Text>
);
