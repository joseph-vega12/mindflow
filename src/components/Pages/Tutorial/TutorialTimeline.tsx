import React, { FC, ReactNode, useLayoutEffect, useRef, useState } from 'react';

import { Box, BoxProps, Button, Grid, Heading, Spinner, Text } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import _ from 'lodash';

import {
  DiagnosticDocumentWithId,
  DiagnosticResult,
  DiagnosticResultDocumentWithId,
  EssayDocumentWithId,
  UserTutorial
} from 'types';
import { Icon } from 'components/common';

import { TutorialVideoType } from './TutorialContainer';

import { DiagnosticConfirmationModal } from '../Diagnostic';
import { db } from 'lib/firebase/firebaseInit';
import { toast } from 'react-toastify';
import { useAuthContext } from 'lib/firebase';
import { useQuery } from 'react-query';
import { collection, getDocs, query, where } from 'firebase/firestore';

interface Props {
  tutorial: UserTutorial;
  handleStartVideo: (videoType: TutorialVideoType) => void;
  handleCompleteOnboarding: () => void | Promise<void>;

  diagnostic: DiagnosticDocumentWithId;
  essay: EssayDocumentWithId;
  wordSpeed?: number;

  isLoading?: boolean;

  /** Rendered directly under step 1 / step 4 (stacked layout puts the videos next to their step). */
  welcomeSlot?: ReactNode;
  tutorialSlot?: ReactNode;
}

export const TutorialTimeline: FC<Props> = ({
  diagnostic,
  essay,
  handleStartVideo,
  handleCompleteOnboarding,
  isLoading,
  tutorial,
  wordSpeed,
  welcomeSlot,
  tutorialSlot
}) => {
  const { user } = useAuthContext();

  const [isDiagnosticConfirmOpen, setIsDiagnosticConfirmOpen] = useState(false);

  const navigate = useNavigate();

  const stepsColumnRef = useRef<HTMLDivElement>(null);
  const timelineLine = useTimelineLine(stepsColumnRef);

  const diagnosticResultsQuery = useQuery(
    ['diagnosticResults'],
    async () => {
      const diagnosticRef = collection(db, 'diagnosticResults');

      const diagnosticResultsQuery = query(
        diagnosticRef,
        where('category', '==', user.userDetails.testType),
        where('userId', '==', user.uid),
        where('order', '==', 0)
      ).withConverter<DiagnosticResultDocumentWithId>({
        fromFirestore: (doc) => {
          return {
            id: doc.id,
            ...(doc.data() as DiagnosticResult)
          };
        },
        toFirestore: (doc: DiagnosticResultDocumentWithId) => {
          return { ...doc };
        },
      })

      const diagnosticResultsSnap = await getDocs(diagnosticResultsQuery);

      const diagnosticResults = diagnosticResultsSnap.docs.map((doc) => doc.data());

      return diagnosticResults;
    },
    {
      enabled: !!user?.uid,
      refetchOnMount: true,
      refetchOnWindowFocus: true
    }
  );

  const handleSpeedReadClick = () => {
    navigate(`/speed-read/${essay.id}`);
    toast.info('Now we are going to test your speed reading skills');
  };

  const handleDiagnosticClick = () => {
    navigate(`/diagnostics/${diagnostic.id}`);
    toast.info('Now we are going to start our diagnostic test');
  };

  if (isLoading) {
    return (
      <Box
        h={{ base: 'auto', xl: '50%' }}
        py={{ base: 10, xl: 0 }}
        w="100%"
        minW={0}
        position={{ base: 'static', xl: 'sticky' }}
        top="0"
        display="flex"
        justifyContent="center"
        alignItems="center"
      >
        <Spinner
          boxSize={{ base: '60px', xl: '100px' }}
          thickness="4px"
          speed="0.8s"
          emptyColor="gray.100"
          color="blue.800"
        />
      </Box>
    );
  }

  let scorePercentage = null;

  if (diagnosticResultsQuery.data?.length) {
    scorePercentage = _.find(diagnosticResultsQuery?.data)?.result?.scorePercentage;
  }

  const hasResults = Boolean(wordSpeed || scorePercentage);

  return (
    <Grid templateColumns={{ base: '1fr', xl: '9fr 3fr' }} w="100%" minW={0} maxW="100%">
      <Box
        ref={stepsColumnRef}
        display="flex"
        flexDirection="column"
        top="0"
        position={{ base: 'relative', xl: 'sticky' }}
        alignSelf={{ base: 'stretch', xl: 'flex-start' }}
        height="auto"
        w="100%"
        minW={0}
      >
        <TimelineLine line={timelineLine} />

        <TutorialTimelineItem
          idx={1}
          tutorial={tutorial}
          tutorialKey="welcomeVideo"
          onClick={() => handleStartVideo('welcome')}
          dependsOn={[]}
          belowCard={welcomeSlot}
        >
          <Text minW={0} wordBreak="break-word">
            Watch the <b>"Welcome to MindFlow program"</b> video{' '}
            <Box as="span" display={{ base: 'inline', xl: 'none' }}>
              below.
            </Box>
            <Box as="span" display={{ base: 'none', xl: 'inline' }}>
              on the left side.
            </Box>
          </Text>
        </TutorialTimelineItem>

        <TutorialTimelineItem
          idx={2}
          tutorial={tutorial}
          tutorialKey="speedReadingTest"
          dependsOn={['welcomeVideo']}
          onClick={handleSpeedReadClick}
        >
          <Icon
            name="speed-reading-test"
            size="14"
            boxSize={{ base: 10, xl: 14 }}
            flexShrink={0}
            mr={{ base: 3, xl: 4 }}
          />

          <Text fontWeight="bold" fontSize={{ base: 'md', md: 'lg', xl: 'xl' }} minW={0} wordBreak="break-word">
            Speed
            <DesktopBreak /> Reading <DesktopBreak /> Test
          </Text>
        </TutorialTimelineItem>

        <TutorialTimelineItem
          idx={3}
          tutorial={tutorial}
          tutorialKey="diagnosticTest"
          dependsOn={['welcomeVideo', 'speedReadingTest']}
          onClick={() => setIsDiagnosticConfirmOpen(true)}
        >
          <Icon
            name="diagnostic-test"
            size="14"
            boxSize={{ base: 10, xl: 14 }}
            flexShrink={0}
            mr={{ base: 3, xl: 4 }}
          />

          <Text fontWeight="bold" fontSize={{ base: 'md', md: 'lg', xl: 'xl' }} minW={0} wordBreak="break-word">
            Diagnostic <DesktopBreak />
            Test
          </Text>
        </TutorialTimelineItem>

        <DiagnosticConfirmationModal
          title="Confirmation Message"
          isOpen={isDiagnosticConfirmOpen}
          onClose={() => setIsDiagnosticConfirmOpen(false)}
          onConfirmation={() => handleDiagnosticClick()}
        />

        <TutorialTimelineItem
          idx={4}
          tutorial={tutorial}
          tutorialKey="tutorialVideo"
          dependsOn={['welcomeVideo', 'speedReadingTest', 'diagnosticTest']}
          onClick={() => handleStartVideo('tutorial')}
          belowCard={tutorialSlot}
        >
          <Text minW={0} wordBreak="break-word">
            Watch the video <DesktopBreak />
            <b>"How does MindFlow work?"</b>
          </Text>
        </TutorialTimelineItem>

        <TutorialTimelineItem
          idx={5}
          tutorial={tutorial}
          tutorialKey="finished"
          isLastItem={true}
          dependsOn={['welcomeVideo', 'speedReadingTest', 'diagnosticTest', 'tutorialVideo']}
          onClick={handleCompleteOnboarding}
        >
          <Icon
            name="complete-onboarding"
            size="14"
            boxSize={{ base: 10, xl: 14 }}
            flexShrink={0}
            mr={{ base: 3, xl: 4 }}
          />

          <Text fontWeight="bold" fontSize={{ base: 'md', md: 'lg', xl: 'xl' }} minW={0} wordBreak="break-word">
            Complete
            <DesktopBreak /> Onboarding
          </Text>
        </TutorialTimelineItem>
      </Box>

      <Box
        display={{ base: hasResults ? 'flex' : 'none', xl: 'flex' }}
        flexDirection={{ base: 'row', xl: 'column' }}
        flexWrap={{ base: 'wrap', xl: 'nowrap' }}
        justifyContent={{ base: 'space-around', xl: 'flex-start' }}
        alignItems={{ base: 'flex-start', xl: 'stretch' }}
        gap={{ base: 4, xl: 0 }}
        top="0"
        position={{ base: 'static', xl: 'sticky' }}
        alignSelf={{ base: 'stretch', xl: 'flex-start' }}
        height="auto"
        pt={{ base: 4, xl: 40 }}
        pb={{ base: 4, xl: 0 }}
        px={{ base: 4, xl: 0 }}
        mt={{ base: 2, xl: 6 }}
        mb={{ base: 4, xl: 0 }}
        bg={{ base: 'white', xl: 'transparent' }}
        borderRadius={{ base: 'xl', xl: 'none' }}
        borderWidth={{ base: '1px', xl: 0 }}
        shadow={{ base: 'sm', xl: 'none' }}
        w="100%"
        minW={0}
        textAlign="center"
      >
        {wordSpeed && (
          <Box display="flex" flexDirection="column" alignItems={{ base: 'center', xl: 'stretch' }} minW={0}>
            <Heading as="h2" size="16" fontWeight="normal" fontSize={{ base: 'sm', xl: 'inherit' }}>
              Your Reading Speed is:
            </Heading>
            <Heading
              as="h2"
              color="green.500"
              size="lg"
              fontSize={{ base: 'xl', xl: '3xl' }}
              fontWeight="300"
              mb={{ base: 0, xl: 2 }}
            >
              {wordSpeed} wpm
            </Heading>
          </Box>
        )}
        {scorePercentage && (
          <Box display="flex" flexDirection="column" alignItems={{ base: 'center', xl: 'stretch' }} minW={0}>
            <Heading
              as="h2"
              size="16"
              fontWeight="normal"
              fontSize={{ base: 'sm', xl: 'inherit' }}
              mt={{ base: 0, xl: 10 }}
              mb="1"
            >
              Diagnostic Result:
            </Heading>
            <Heading as="h2" color="green.500" size="xl" fontSize={{ base: '2xl', xl: '4xl' }} fontWeight="300" mb="2">
              {scorePercentage}%
            </Heading>
            <Button
              variant="outline"
              colorScheme="blue"
              size="sm"
              onClick={() => navigate(`/diagnostics/${diagnostic.id}/result`)}
            >
              Check result
            </Button>
          </Box>
        )}
      </Box>
    </Grid>
  );
};
// Vertical gap between timeline items.
const ITEM_GAP = { base: 6, xl: 10 };

type LineBox = { left: number; top: number; height: number } | null;

// One continuous dashed line from the first step circle's center to the last one's, measured from the DOM.
// A single element keeps the dash pattern unbroken (per-item segments restart the pattern at every join),
// and measuring keeps it exact whatever the card heights, inline videos or breakpoint.
const useTimelineLine = (columnRef: React.RefObject<HTMLDivElement>) => {
  const [line, setLine] = useState<LineBox>(null);

  useLayoutEffect(() => {
    const column = columnRef.current;
    if (!column) return;

    const measure = () => {
      const dots = column.querySelectorAll<HTMLElement>('[data-timeline-dot]');
      if (dots.length < 2) return setLine(null);

      const base = column.getBoundingClientRect();
      const first = dots[0].getBoundingClientRect();
      const last = dots[dots.length - 1].getBoundingClientRect();
      const next = {
        left: Math.round(first.left - base.left + first.width / 2),
        top: Math.round(first.top - base.top + first.height / 2),
        height: Math.round(last.top + last.height / 2 - (first.top + first.height / 2))
      };

      setLine((prev) =>
        prev && prev.left === next.left && prev.top === next.top && prev.height === next.height ? prev : next
      );
    };

    measure();
    // Re-measure when the column or anything inside it changes size (resize, text wrap, video show/collapse).
    const observer = new ResizeObserver(measure);
    observer.observe(column);
    column.querySelectorAll('*').forEach((el) => observer.observe(el));
    window.addEventListener('resize', measure);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  });

  return line;
};

const TimelineLine: FC<{ line: LineBox }> = ({ line }) =>
  line ? (
    <Box
      aria-hidden
      position="absolute"
      // Same stroke as the original connector: 2px dashed border on each side of a 0-width box (4px total).
      left={`${line.left - 2}px`}
      top={`${line.top}px`}
      h={`${line.height}px`}
      w={0}
      borderLeft="2px dashed #94D4D6"
      borderRight="2px dashed #94D4D6"
      zIndex={0}
      pointerEvents="none"
    />
  ) : null;

// Line break that only renders at xl+ so card labels flow on one line on phones/tablets.
const DesktopBreak: FC = () => <Box as="br" display={{ base: 'none', xl: 'inline' }} />;

interface TutorialTimelineItemProps extends BoxProps {
  idx: number;
  tutorial: UserTutorial;
  tutorialKey?: keyof UserTutorial;
  isLastItem?: boolean;
  dependsOn?: string[];
  /** Content shown under the step card (e.g. its video), indented to the card; the connector runs past it. */
  belowCard?: ReactNode;
}
const TutorialTimelineItem: FC<TutorialTimelineItemProps> = ({
  children,
  idx,
  isLastItem,
  tutorial,
  tutorialKey,
  dependsOn,
  onClick,
  belowCard,
  ...rest
}) => {
  const isCompleted = Boolean(tutorialKey && tutorial[tutorialKey]);
  const isNextStep = !isCompleted && Boolean(dependsOn?.every((key) => tutorial[key as keyof UserTutorial]));
  const bgColor = isCompleted ? 'green.500' : isNextStep ? 'blue.500' : 'gray.500';


  return (
    <Box mb={ITEM_GAP} w="100%" minW={0} maxW="100%">
      <Box
        display="flex"
        alignItems="center"
        w="100%"
        minW={0}
        maxW="100%"
        position="relative"
        color="white"
        cursor={isNextStep && onClick ? 'pointer' : 'default'}
        onClick={isNextStep ? onClick : undefined}
        {...rest}
      >
        <Box
          data-timeline-dot
          height={{ base: '36px', xl: '45px' }}
          width={{ base: '36px', xl: '45px' }}
          flexShrink={0}
          position="relative"
          zIndex={1}
          display="flex"
          alignItems="center"
          justifyContent="center"
          mr={{ base: 3, xl: 'lg' }}
          fontWeight="bold"
          borderRadius="100%"
          bgColor={bgColor}
          fontSize={{ base: 'xl', xl: '2xl' }}
        >
          {idx}
        </Box>

        <Box
          w={{ base: '100%', xl: '300px' }}
          h={{ base: 'auto', xl: '135px' }}
          minH={{ base: '88px', md: '100px', xl: '135px' }}
          flex={{ base: '1 1 0%', xl: '0 1 auto' }}
          minW={0}
          display="flex"
          alignItems="center"
          py={{ base: 4, xl: 7 }}
          px={{ base: 4, md: 6, xl: 12 }}
          bgColor={bgColor}
          borderRadius="3xl"
          shadow="lg"
          fontSize={{ base: 'md', md: 'lg' }}
        >
          {children}
        </Box>
      </Box>

      <Box
        position="relative"
        w="100%"
        minW={0}
        pl={{ base: '48px', xl: '69px' }}
      >
        {belowCard}
      </Box>
    </Box>
  );
};
