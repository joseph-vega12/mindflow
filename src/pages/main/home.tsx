import React, { FC, useEffect, useMemo } from 'react';

import { Flex as ChakraFlex, Grid as ChakraGrid, Heading as ChakraHeading } from '@chakra-ui/react';
import { get, sortBy, uniqBy } from 'lodash';
import { useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';

import { ActivitiesResume, StudentComprehensionData, StudentSpeedReadingData } from 'components/analytics';
import { BaseCard, Icon, Loading } from 'components/common';
import {
  DiagnosticsResumed,
  Footer,
  ImprovementCard,
  NextLessons,
  ProgressCard,
  RecentActivities
} from 'components/Pages/Home';
import { UserEvolutionChart } from 'components/Pages/Home/UserEvolutionChart';

import { BrainEyeTestResult, Diagnostic, DiagnosticDocumentWithId, PracticeTestResult, UserActivity } from 'types';
import { FeedActivity, FeedActivityWithId } from 'types/firestoreDb/Feed';
import { useAuthContext, useFirebaseContext, useTestResultList } from 'lib/firebase';
import { usePlaylists } from 'lib/api';
import { db } from 'lib/firebase/firebaseInit';
import { collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore';

export const Home: FC = () => {
  const { user } = useAuthContext();

  const { firestore } = useFirebaseContext();

  const navigate = useNavigate();

  const userDifficultLevel = user?.userDetails?.difficultLevel;
  const testType = user?.userDetails?.testType ?? '';

  const playlistsIds = ['zvephgab', 'mADJpTBb'];
  const [playlists, playlistsLoading] = usePlaylists(playlistsIds);

  useEffect(() => {
    const tutorial = get(user, ['userDetails', 'activity', 'tutorial']);

    // `finished` is the onboarding gate; step flags only drive the /tutorial UI.
    if (user && !tutorial?.finished) {
      navigate('/tutorial');
    }
  }, [user, navigate]);

  const { counters, userStats, watchedVideosIds } = useMemo<{
    counters: UserActivity['counters'];
    userStats: UserActivity['stats'];
    watchedVideosIds: string[];
  }>(() => {
    const userActivity = get(user, ['userDetails', 'activity']);
    const userStats = get(userActivity, 'stats');

    return {
      watchedVideosIds: Object.keys(userStats?.videos ?? {}),
      counters: userActivity?.counters,
      userStats
    };
  }, [user]);

  const essaysSizeQuery = useQuery(['texts'], async () => {
    const essaySnap = await getDocs(
      query(collection(db, 'essays'), where('category', '==', userDifficultLevel))
    );

    return essaySnap.size;
  });

  const resumedDiagnosticResults = get(user, ['userDetails', 'activity', 'stats', 'diagnostics', testType]);
  const { data: diagnostics, isLoading: diagnosticsIsLoading } = useQuery(
    ['diagnostics', testType],
    async () => {
      const diagnosticsRef = collection(firestore, 'diagnostics').withConverter<DiagnosticDocumentWithId>({
        fromFirestore: (snapshot) => {
          return {
            id: snapshot.id,
            ...(snapshot.data() as Diagnostic)
          };
        },
        toFirestore: (doc: Diagnostic) => doc
      });

      const diagnosticsQuery = query(
        diagnosticsRef,
        where('category', '==', testType),
        orderBy('order'),
        limit(6)
      );

      const snapshot = await getDocs(diagnosticsQuery);
      return snapshot.docs.map((doc) => doc.data());
    },
    {
      refetchOnMount: false,
      refetchOnWindowFocus: false
    }
  );

  const feedQuery = useQuery(
    ['feed'],
    async () => {
      if (!user?.uid) return [];

      const feedRef = collection(firestore, 'feed').withConverter<FeedActivityWithId>({
        fromFirestore: (snapshot) => ({
          id: snapshot.id,
          ...(snapshot.data() as FeedActivity)
        }),
        toFirestore: (doc: FeedActivityWithId) => doc
      });

      const feedQuery = query(
        feedRef,
        where('user.id', '==', user.uid),
        limit(20)
      );

      const feedSnap = await getDocs(feedQuery);
      const feedEvents = feedSnap.docs.map(doc => doc.data());

      return sortBy(feedEvents, 'timestamp').reverse();
    },
    {
      refetchOnMount: true,
      refetchOnWindowFocus: true
    }
  );

  const brainEyeTestsResults = useTestResultList<BrainEyeTestResult>(['brain-eye-coordination']);
  const practiceTestsResults = useTestResultList<PracticeTestResult>(['practice']);

  const practicedTexts = uniqBy([...brainEyeTestsResults, ...practiceTestsResults], 'textId');

  const speedTestResultsQuantity = get(user, ['userDetails', 'activity', 'counters', 'speedRead'], 0);
  return (
    <ChakraFlex width="100%" maxW="100%" minW={0} height="100%" flexDirection="column" gap={4}>
      {/* Dense 3-col desktop starts at xl (~1280). lg–xl stays stacked to avoid squish with sidebar. */}
      <ChakraGrid
        width="100%"
        minW={0}
        gap={4}
        gridTemplateColumns={{
          base: '1fr',
          xl: 'minmax(0, 1fr) minmax(0, 1fr) minmax(0, 2fr)'
        }}
      >
        <DiagnosticsResumed
          diagnostics={diagnostics}
          isLoading={diagnosticsIsLoading}
          resumedDiagnotiscsResults={resumedDiagnosticResults}
        />
        <ChakraFlex width="100%" height="100%" minW={0} flexDirection="column" gap={4}>
          <ProgressCard
            flex="1"
            title="Speed Assessment"
            value={speedTestResultsQuantity ?? 0}
            total={essaysSizeQuery.data ?? 0}
            isLoading={essaysSizeQuery.isLoading}
            isPercentage={false}
          />
          <ProgressCard
            flex="1"
            title="Practices Completed"
            value={practiceTestsResults.length}
            total={essaysSizeQuery.data ?? 0}
            isLoading={essaysSizeQuery.isLoading}
            isPercentage={false}
          />
          <ImprovementCard
            flex="1"
            title="Improvement"
            value={userStats?.wordSpeed.firstWordSpeed}
            total={userStats?.wordSpeed.bestWordSpeed}
          />
        </ChakraFlex>
        <BaseCard title="Reading Speed and Comprehension History" minW={0} w="100%">
          <ChakraFlex width="100%" justifyContent="center" alignItems="center">
            <ChakraFlex width="100%" height={{ base: '180px', xl: '250px' }} minW={0}>
              <UserEvolutionChart stats={userStats} />
            </ChakraFlex>
          </ChakraFlex>
        </BaseCard>
      </ChakraGrid>

      <ChakraGrid
        width="100%"
        minW={0}
        gap={4}
        alignItems="stretch"
        gridTemplateColumns={{
          base: '1fr',
          xl: 'minmax(0, 1.4fr) minmax(0, 1.2fr) minmax(0, 1.4fr)'
        }}
      >
        <ChakraFlex width="100%" minW={0}>
          <Loading width="100%" isLoading={playlistsLoading} boxSize="lg">
            <NextLessons playlists={playlists} watchedVideosIds={watchedVideosIds} />
          </Loading>
        </ChakraFlex>

        <ChakraGrid
          width="100%"
          height="100%"
          minW={0}
          gap={3}
          gridTemplateColumns={{ base: '1fr 1fr', md: '1fr 1fr 1fr', xl: '1fr 1fr' }}
          gridTemplateRows={{ base: 'auto', xl: '1fr 1fr' }}
          color="white"
        >
          <BaseCard
            w="100%"
            h="100%"
            minW={0}
            minH={{ base: '110px', xl: 0 }}
            cursor="pointer"
            background="teal.500"
            _hover={{ bg: 'teal.300' }}
            onClick={() => navigate('/library')}
          >
            <ChakraFlex flexDirection="column" alignItems="center" justifyContent="space-around" height="100%">
              <Icon name="practice_skills" fontSize={{ base: '3xl', xl: '4xl' }} />
              <ChakraHeading as="h2" textAlign="center" fontSize={{ base: 'sm', xl: 'md' }}>
                Practice
                <br />
                Skills
              </ChakraHeading>
            </ChakraFlex>
          </BaseCard>
          <BaseCard
            w="100%"
            h="100%"
            minW={0}
            minH={{ base: '110px', xl: 0 }}
            background="blue.500"
            cursor="pointer"
            _hover={{ bg: 'blue.700' }}
            onClick={() => navigate('/speed-read')}
          >
            <ChakraFlex flexDirection="column" alignItems="center" justifyContent="space-around" height="100%">
              <Icon name="speed-reading-test" fontSize={{ base: '3xl', xl: '4xl' }} />
              <ChakraHeading as="h2" textAlign="center" fontSize={{ base: 'sm', xl: 'md' }}>
                Speed
                <br />
                Reading
                <br />
                Test
              </ChakraHeading>
            </ChakraFlex>
          </BaseCard>
          <BaseCard
            w="100%"
            h="100%"
            minW={0}
            minH={{ base: '90px', xl: 0 }}
            cursor="pointer"
            background="red.500"
            gridColumn={{ base: 'span 2', md: 'auto', xl: 'span 2' }}
            _hover={{ bg: 'red.800' }}
            onClick={() => navigate('/diagnostics')}
          >
            <ChakraFlex
              height="100%"
              alignItems="center"
              justifyContent={{ base: 'center', md: 'space-around', xl: 'center' }}
              flexDirection={{ base: 'row', md: 'column', xl: 'row' }}
              gap={3}
            >
              <Icon name="diagnostic-test" fontSize={{ base: '3xl', xl: '4xl' }} />
              <ChakraHeading as="h2" textAlign={{ base: 'left', md: 'center', xl: 'left' }} fontSize={{ base: 'sm', xl: 'md' }}>
                Take
                <br />
                Diagnostic
                <br />
                Test
              </ChakraHeading>
            </ChakraFlex>
          </BaseCard>
        </ChakraGrid>

        <Loading isLoading={feedQuery.isLoading} boxSize="xl" minW={0} w="100%">
          <RecentActivities activities={feedQuery.data ?? []} />
        </Loading>
      </ChakraGrid>

      <ChakraFlex flexDirection={{ base: 'column', xl: 'row' }} alignItems="stretch" gap={4} minW={0} w="100%">
        <BaseCard minW={0} h="100%" alignSelf="stretch">
          <ActivitiesResume
            finishedDiagnostics={counters?.diagnostics}
            finishedSpeedReads={counters?.speedRead}
            finishedPractices={counters?.practices}
            finishedBrainEye={counters?.brainEyeCoordination}
            finishedVideos={watchedVideosIds.length}
          />
        </BaseCard>
        <ChakraFlex
          width="100%"
          minW={0}
          flex="1"
          flexDirection={{ base: 'row', xl: 'column' }}
          gap={4}
        >
          <BaseCard width="100%" minW={0} flex="1" h="100%">
            <StudentSpeedReadingData wordSpeedStats={userStats?.wordSpeed} />
          </BaseCard>
          <BaseCard width="100%" minW={0} flex="1" h="100%">
            <StudentComprehensionData comprehensionStats={userStats?.comprehension} />
          </BaseCard>
        </ChakraFlex>
      </ChakraFlex>
      <Footer />
    </ChakraFlex>
  );
};
