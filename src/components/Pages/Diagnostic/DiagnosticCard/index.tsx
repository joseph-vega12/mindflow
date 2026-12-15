import React, { FC } from 'react';
import { Box, Button, CircularProgress, CircularProgressLabel, Flex, Text } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';

import { DiagnosticCardRequirements } from './DiagnosticCardRequirements';
import { CompactCardShell, CompactLockedNote, CompactResultBody } from './CompactDiagnosticCard';
import { DiagnosticRequirements, DiagnosticResultDocumentWithId, ResumedDiagnosticDocumentWithId } from 'types';
import { diagnosticRequirementsFulfilled } from 'lib/core/diagnostic';
import { Icon, InfoDescription, Timer } from 'components/common';
import { useTestResultList } from 'lib/firebase';

interface DiagnosticCardProps {
  disabled?: boolean;
  diagnostic: ResumedDiagnosticDocumentWithId;
  requirements: DiagnosticRequirements;
  result?: DiagnosticResultDocumentWithId;
  onGoToDiagnostic: (diagnostic: ResumedDiagnosticDocumentWithId) => void;
  /** Phones/tablets (below lg): compact card with every detail visible. */
  compact?: boolean;
}

export const DiagnosticCard: FC<DiagnosticCardProps> = ({
  result,
  diagnostic,
  disabled = false,
  requirements,
  onGoToDiagnostic,
  compact = false
}) => {
  const navigate = useNavigate();
  const testResults = useTestResultList([]);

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
      const requirementsFulfilled = diagnosticRequirementsFulfilled(diagnostic, testResults);

      return (
        <CompactCardShell
          name={diagnostic.name}
          status={requirementsFulfilled ? 'available' : 'locked'}
          isHeaderDisabled={!requirementsFulfilled}
          onHeaderClick={() => onGoToDiagnostic(diagnostic)}
        >
          <DiagnosticCardRequirements requirements={requirements} variant="compact" mt={3} />
        </CompactCardShell>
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
    const requirementsFulfilled = diagnosticRequirementsFulfilled(diagnostic, testResults);

    return (
      <Box py={{ base: 2, md: 4 }} px={2} boxShadow="md" borderRadius="sm">
        <Flex align="center" gap={2} px={{ base: 1, md: 0 }} mb={{ base: 1, md: 0 }}>
          <Button
            width={{ base: '100%', md: '90%' }}
            my={{ base: 1, md: 'md' }}
            display="block"
            mx="auto"
            size="sm"
            variant="solid"
            isDisabled={!requirementsFulfilled}
            colorScheme={requirementsFulfilled ? 'orange' : 'gray'}
            onClick={() => onGoToDiagnostic(diagnostic)}
            flex="1"
          >
            <Icon name="unlock" size="sm" color="white" mr={2} mb={1} />
            {diagnostic.name}
          </Button>
        </Flex>

        <DiagnosticCardRequirements requirements={requirements} mt="lg" />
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
