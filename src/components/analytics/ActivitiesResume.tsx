import React, { FC } from 'react';

import { Flex as ChakraFlex, Grid as ChakraGrid, Heading as ChakraHeading } from '@chakra-ui/react';

import { Icon } from 'components/common';

interface ActivitiesResumeProps {
  finishedBrainEye?: number;
  finishedDiagnostics?: number;
  finishedPractices?: number;
  finishedSpeedReads?: number;
  finishedVideos?: number;
}

export const ActivitiesResume: FC<ActivitiesResumeProps> = ({
  finishedBrainEye = 0,
  finishedDiagnostics = 0,
  finishedPractices = 0,
  finishedSpeedReads = 0,
  finishedVideos = 0
}) => {
  const items = [
    { icon: 'diagnostic-test' as const, value: finishedDiagnostics, label: 'Diagnostics' },
    { icon: 'speed-reading-test' as const, value: finishedSpeedReads, label: 'Speed Assessments' },
    { icon: 'practices' as const, value: finishedPractices, label: 'Practice' },
    { icon: 'brain_eye_coordination_mono' as const, value: finishedBrainEye, label: 'Brain Eye Coordination' },
    { icon: 'videos_watched' as const, value: finishedVideos, label: 'Videos Watched' }
  ];

  return (
    <ChakraFlex paddingX={{ base: 'none', md: 'xl', lg: 'none' }} flexDirection="column" minW={0} w="100%" maxW="100%">
      {items.map(({ icon, value, label }) => (
        <ChakraGrid
          key={label}
          marginBottom="md"
          templateColumns="auto minmax(0, 1fr) minmax(0, 1.5fr)"
          alignItems="center"
          gap={2}
          minW={0}
          w="100%"
        >
          <Icon name={icon} fontSize={{ base: '2xl', lg: '3xl' }} color="teal.500" flexShrink={0} />
          <ChakraHeading as="h5" fontWeight="300" fontSize={{ base: '2xl', lg: '4xl' }} textAlign="center" minW={0}>
            {value ?? '-'}
          </ChakraHeading>
          <ChakraHeading
            as="h4"
            fontWeight="500"
            fontSize={{ base: 'sm', md: 'md', lg: 'lg' }}
            whiteSpace="normal"
            wordBreak="break-word"
            lineHeight="short"
            minW={0}
          >
            {label}
          </ChakraHeading>
        </ChakraGrid>
      ))}
    </ChakraFlex>
  );
};
