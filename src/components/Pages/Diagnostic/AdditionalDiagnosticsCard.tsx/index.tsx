import React, { FC } from 'react';
import { Box, Button, CircularProgress, CircularProgressLabel, Flex, Text } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';

import { DiagnosticRequirements, DiagnosticResultDocumentWithId, ResumedDiagnosticDocumentWithId } from 'types';
import { Icon, InfoDescription, Timer } from 'components/common';

import { CompactCardShell, CompactLockedNote, CompactResultBody } from '../DiagnosticCard/CompactDiagnosticCard';

interface DiagnosticCardProps {
  disabled?: boolean;
  diagnostic: ResumedDiagnosticDocumentWithId;
  requirements?: DiagnosticRequirements;
  result?: DiagnosticResultDocumentWithId;
  onGoToDiagnostic: (diagnostic: ResumedDiagnosticDocumentWithId) => void;
  /** Phones/tablets (below lg): compact card with every detail visible. */
  compact?: boolean;
}

export const AdditionalDiagnosticsCard: FC<DiagnosticCardProps> = ({
  result,
  diagnostic,
  disabled = false,
  onGoToDiagnostic,
  compact = false
}) => {
  const navigate = useNavigate();

  const goToResult = () => navigate(`/diagnostics/${diagnostic.id}/result`);

  if (compact) {
    if (!result && disabled) {
      return (
        <CompactCardShell name={diagnostic.name} status="locked" isHeaderDisabled>
          <CompactLockedNote />
        </CompactCardShell>
      );
    }

    if (!result) {
      return (
        <CompactCardShell
          name={diagnostic.name}
          status="available"
          onHeaderClick={() => onGoToDiagnostic(diagnostic)}
        />
      );
    }

    return (
      <CompactCardShell name={diagnostic.name} status="completed">
        <CompactResultBody result={result} onCheckResult={goToResult} />
      </CompactCardShell>
    );
  }

  if (!result && disabled) {
    return (
      <Box py={{ base: 2, md: 4 }} px={2}>
        <Button
          width={{ base: '100%', md: '90%' }}
          my={{ base: 1, md: 'md' }}
          size="sm"
          display="block"
          mx="auto"
          variant="solid"
          colorScheme="gray"
          disabled={true}
        >
          <Icon name="lock" size="sm" color="gray.500" mr={2} mb={1} />
          {diagnostic.name}
        </Button>
      </Box>
    );
  }

  if (!result) {
    return (
      <Box py={{ base: 1, md: 0 }} px={2}>
        <Button
          width={{ base: '100%', md: '90%' }}
          my={{ base: 1, md: 'md' }}
          display="block"
          mx="auto"
          size="sm"
          variant="solid"
          colorScheme="orange"
          onClick={() => onGoToDiagnostic(diagnostic)}
        >
          <Icon name="unlock" size="sm" color="white" mr={2} mb={1} />
          {diagnostic.name}
        </Button>
      </Box>
    );
  }

  const resultDetails = result.result;

  return (
    <Box boxShadow="md" borderRadius="sm">
      <Box py={{ base: 2, md: 4 }} px={2}>
        <Flex align="center" gap={2} mb={{ base: 1, md: 0 }}>
          <Button
            colorScheme="green"
            width={{ base: '100%', md: '90%' }}
            size="sm"
            my={{ base: 1, md: 'md' }}
            display="block"
            mx="auto"
            flex="1"
          >
            {diagnostic.name}
          </Button>
        </Flex>

        <Box mt={4} display="flex" alignItems="center" flexDirection="column">
          <Text color="gray.500" fontSize="sm">
            Your score:
          </Text>
          <Box>
            <CircularProgress value={resultDetails?.scorePercentage ?? 0} color="green.300" size="100px" my={2}>
              <CircularProgressLabel>{resultDetails?.scorePercentage ?? 0}%</CircularProgressLabel>
            </CircularProgress>
          </Box>
          <Box>
            <Text color="gray.500" fontSize="sm" textAlign="center">
              Total Time: <Timer time={resultDetails?.totalTime ?? 0} fontSize="sm" />
            </Text>
          </Box>
        </Box>
        <Box py={4} px={2} bg="gray.100" textAlign="center">
          <InfoDescription
            label="Correct Answers"
            description={`${resultDetails?.totalScore ?? 0}/${resultDetails?.totalOfQuestions ?? 0}`}
            fontSize="sm"
          />
          <Box textAlign="center" my={3}>
            <Button variant="outline" colorScheme="blue" size="sm" onClick={goToResult}>
              Check result
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
