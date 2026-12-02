import React, { FC, useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  CircularProgressLabel,
  Collapse,
  Flex,
  Text,
  useBreakpointValue
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';

import { DiagnosticCardRequirements } from './DiagnosticCardRequirements';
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
}

export const DiagnosticCard: FC<DiagnosticCardProps> = ({
  result,
  diagnostic,
  disabled = false,
  requirements,
  onGoToDiagnostic
}) => {
  const navigate = useNavigate();
  const testResults = useTestResultList([]);
  const isMobile = useBreakpointValue({ base: true, lg: false }) ?? true;
  const [expanded, setExpanded] = useState(false);

  const showDetails = !isMobile || expanded;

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
          {isMobile && (
            <Button
              size="sm"
              variant="ghost"
              flexShrink={0}
              aria-label={expanded ? 'Hide details' : 'Show details'}
              onClick={() => setExpanded((prev) => !prev)}
            >
              <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size="sm" />
            </Button>
          )}
        </Flex>

        {isMobile ? (
          <Collapse in={showDetails} animateOpacity>
            <DiagnosticCardRequirements requirements={requirements} mt={{ base: 2, md: 'lg' }} />
          </Collapse>
        ) : (
          <DiagnosticCardRequirements requirements={requirements} mt="lg" />
        )}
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
          {isMobile && (
            <Button
              size="sm"
              variant="ghost"
              flexShrink={0}
              aria-label={expanded ? 'Hide details' : 'Show details'}
              onClick={() => setExpanded((prev) => !prev)}
            >
              <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size="sm" />
            </Button>
          )}
        </Flex>

        {isMobile && !expanded && (
          <Flex align="center" justify="space-between" gap={3} px={1} mt={1} mb={1}>
            <Text color="gray.600" fontSize="sm">
              Score:{' '}
              <Text as="span" fontWeight="600" color="green.600">
                {resultDetails?.scorePercentage ?? 0}%
              </Text>
            </Text>
            <Button
              variant="outline"
              colorScheme="blue"
              size="sm"
              onClick={() => navigate(`/diagnostics/${diagnostic.id}/result`)}
            >
              Check result
            </Button>
          </Flex>
        )}

        {isMobile ? (
          <Collapse in={showDetails} animateOpacity>
            <Box mt={3} display="flex" alignItems="center" flexDirection="column">
              <Text color="gray.500" fontSize="sm">
                Your score:
              </Text>
              <Box>
                <CircularProgress
                  value={resultDetails?.scorePercentage ?? 0}
                  color="green.300"
                  size={{ base: '80px', md: '100px' }}
                  my={2}
                >
                  <CircularProgressLabel>{resultDetails?.scorePercentage ?? 0}%</CircularProgressLabel>
                </CircularProgress>
              </Box>
              <Box>
                <Text color="gray.500" fontSize="sm" textAlign="center">
                  Total Time: <Timer time={resultDetails?.totalTime ?? 0} fontSize="sm" />
                </Text>
              </Box>
            </Box>
            <Box py={3} px={2} bg="gray.100" textAlign="center" mt={2} borderBottomRadius="sm">
              <InfoDescription
                label="Correct Answers"
                description={`${resultDetails?.totalScore ?? 0}/${resultDetails?.totalOfQuestions ?? 0}`}
                fontSize="sm"
              />
              <Box textAlign="center" my={3}>
                <Button
                  variant="outline"
                  colorScheme="blue"
                  size="sm"
                  onClick={() => navigate(`/diagnostics/${diagnostic.id}/result`)}
                >
                  Check result
                </Button>
              </Box>
            </Box>
          </Collapse>
        ) : (
          <>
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
                <Button
                  variant="outline"
                  colorScheme="blue"
                  size="sm"
                  onClick={() => navigate(`/diagnostics/${diagnostic.id}/result`)}
                >
                  Check result
                </Button>
              </Box>
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
};
