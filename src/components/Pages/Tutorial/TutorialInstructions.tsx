import React, { FC, useEffect, useState } from 'react';

import { Box, BoxProps, Divider, Flex, Text } from '@chakra-ui/react';

import { Icon } from 'components/common';
import { VideoPlayer } from 'components/common';

import { useAuthContext } from 'lib/firebase';

interface Props {
  onWelcomeVideoFinish: () => void;
  onTutorialVideoFinish: () => void;
  showWelcomeVideo: boolean;
  showTutorialVideo: boolean;
}

const WELCOME_VIDEO = { id: 'welcome', url: 'https://cdn.jwplayer.com/videos/0kIYNF2I.mp4', caption: 'Welcome to MindFlow & Onboarding' };
const TUTORIAL_VIDEO = { id: 'tutorial', url: 'https://cdn.jwplayer.com/videos/3nQyI6Nj.mp4', caption: 'How does MindFlow work?' };

const TUTORIAL_INTRO =
  'Now it’s your turn! Watch the video to understand how you use the platform. Learn about the different techniques, the components of the platform, and how the system tracks your progress and improvements.';

// Once a JW player has mounted, keep it mounted for this page session.
// Unmounting after "complete" races JW's DOM teardown and blanks the page
// (React removeChild NotFoundError). Hide by collapsing layout instead.
const useStickyMount = (shouldShow: boolean) => {
  const [mounted, setMounted] = useState(shouldShow);

  useEffect(() => {
    if (shouldShow) {
      setMounted(true);
    }
  }, [shouldShow]);

  return mounted;
};

// Layout props that hide a mounted section without unmounting it.
const collapseProps = (isVisible: boolean): BoxProps => ({
  maxH: isVisible ? 'none' : '0px',
  opacity: isVisible ? 1 : 0,
  overflow: 'hidden',
  pointerEvents: isVisible ? 'auto' : 'none',
  'aria-hidden': !isVisible
});

const CompletedBanner: FC<{ label: string; mb?: BoxProps['mb'] }> = ({ label, mb }) => (
  <Box
    borderRadius={{ base: 'xl', md: 20 }}
    textAlign="center"
    shadow="md"
    mb={mb}
    bg="green.50"
    borderWidth={1}
    borderColor="green.200"
    py={{ base: 4, md: 7 }}
    px={4}
    w="100%"
    minW={0}
    maxW="100%"
  >
    <Text fontSize={{ base: 'md', md: 'lg', xl: 'xl' }} color="green.700" fontWeight="bold" wordBreak="break-word">
      {label}
    </Text>
  </Box>
);

interface VideoCardProps extends BoxProps {
  video: typeof WELCOME_VIDEO;
  isVisible: boolean;
  onFinish: () => void;
}

const VideoCard: FC<VideoCardProps> = ({ video, isVisible, onFinish, ...rest }) => (
  <Box
    borderRadius={{ base: 'xl', md: 20 }}
    overflow="hidden"
    textAlign="center"
    shadow="md"
    w="100%"
    minW={0}
    maxW="100%"
    {...collapseProps(isVisible)}
    {...rest}
  >
    <VideoPlayer id={video.id} videoUrl={video.url} onFinish={onFinish} isActive={isVisible} />
    <Text
      fontSize={{ base: 'md', md: 'lg', xl: 'xl' }}
      bg="white"
      py={{ base: 4, md: 7 }}
      px={4}
      borderWidth={1}
      borderStyle="solid"
      wordBreak="break-word"
    >
      {video.caption}
    </Text>
  </Box>
);

/** "Welcome to MindFlow, <name>!" intro with its divider. Top of the page when stacked, top of the left column on desktop. */
export const TutorialWelcomeHeader: FC<BoxProps> = (props) => {
  const { user } = useAuthContext();

  return (
    <Box w="100%" minW={0} maxW="100%" {...props}>
      <Flex flexDirection={{ base: 'column', xl: 'row' }} alignItems="center" w="100%" minW={0}>
        <Icon name="welcome" fontSize={{ base: '4xl', md: '5xl', xl: '6xl' }} />
        <Text
          as="p"
          fontWeight="bold"
          color="gray.600"
          fontSize={{ base: 'sm', md: 'md' }}
          textAlign={{ base: 'center', xl: 'left' }}
          mt={{ base: 3, xl: 0 }}
          ml={{ base: 0, xl: 8 }}
          mr={{ base: 0, xl: 2 }}
          minW={0}
          wordBreak="break-word"
        >
          Welcome to MindFlow, {user?.userDetails?.firstName}! <br />
          Follow the next steps to learn how the platform works and to begin your speed reading training.
        </Text>
      </Flex>

      <Divider borderTopColor="teal.500" mt={4} mb={{ base: 6, xl: 10 }} borderTopWidth={2} />
    </Box>
  );
};

interface InlineVideoProps {
  isVisible: boolean;
  onFinish: () => void;
}

/** Welcome video rendered directly under timeline step 1 (stacked layout, below xl). */
export const InlineWelcomeVideo: FC<InlineVideoProps> = ({ isVisible, onFinish }) => {
  const mounted = useStickyMount(isVisible);
  if (!mounted) return null;

  return <VideoCard video={WELCOME_VIDEO} isVisible={isVisible} onFinish={onFinish} mt={isVisible ? 3 : 0} />;
};

/** Intro + tutorial video rendered directly under timeline step 4 (stacked layout, below xl). */
export const InlineTutorialVideo: FC<InlineVideoProps> = ({ isVisible, onFinish }) => {
  const mounted = useStickyMount(isVisible);
  if (!mounted) return null;

  return (
    <Box w="100%" minW={0} mt={isVisible ? 3 : 0} {...collapseProps(isVisible)}>
      <Text as="p" fontWeight="bold" color="gray.600" fontSize={{ base: 'sm', md: 'md' }} mb={3} wordBreak="break-word">
        {TUTORIAL_INTRO}
      </Text>
      <VideoCard video={TUTORIAL_VIDEO} isVisible={isVisible} onFinish={onFinish} />
    </Box>
  );
};

/** Desktop (xl+) left column: header, welcome video, tutorial section and completion banners. */
export const TutorialInstructions: FC<Props> = ({
  onWelcomeVideoFinish,
  onTutorialVideoFinish,
  showWelcomeVideo,
  showTutorialVideo
}) => {
  const welcomeMounted = useStickyMount(showWelcomeVideo);
  const tutorialMounted = useStickyMount(showTutorialVideo);

  // When welcome completes, bring the next video into view without a full page reload.
  useEffect(() => {
    if (!showWelcomeVideo && showTutorialVideo) {
      const el = document.getElementById('tutorial-section');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [showWelcomeVideo, showTutorialVideo]);

  return (
    <Box d="flex" flexDir="column" w="100%" minW={0} maxW="100%">
      <TutorialWelcomeHeader />

      {welcomeMounted && (
        <VideoCard
          video={WELCOME_VIDEO}
          isVisible={showWelcomeVideo}
          onFinish={onWelcomeVideoFinish}
          mb={showWelcomeVideo ? { base: 8, xl: 14 } : 0}
        />
      )}

      {!showWelcomeVideo && <CompletedBanner label="Welcome video completed" mb={{ base: 8, xl: 14 }} />}

      {(tutorialMounted || showTutorialVideo) && (
        <Box id="tutorial-section" w="100%" minW={0} maxW="100%">
          <Box
            display="flex"
            flexDirection={{ base: 'column', xl: 'row' }}
            alignItems={{ base: 'center', xl: 'stretch' }}
            {...collapseProps(showTutorialVideo)}
          >
            <Icon name="ready-set-go" fontSize={{ base: '4xl', md: '5xl', xl: '6xl' }} />

            <Text
              as="p"
              fontWeight="bold"
              color="gray.600"
              fontSize={{ base: 'sm', md: 'md' }}
              textAlign={{ base: 'center', xl: 'left' }}
              mt={{ base: 3, xl: 0 }}
              ml={{ base: 0, xl: 8 }}
              mr={{ base: 0, xl: 2 }}
              minW={0}
              wordBreak="break-word"
            >
              {TUTORIAL_INTRO}
            </Text>
          </Box>

          <Box {...collapseProps(showTutorialVideo)}>
            <Divider borderTopColor="teal.500" mt={4} mb={{ base: 6, xl: 10 }} borderTopWidth={2} />
          </Box>

          <VideoCard video={TUTORIAL_VIDEO} isVisible={showTutorialVideo} onFinish={onTutorialVideoFinish} />

          {tutorialMounted && !showTutorialVideo && <CompletedBanner label="Tutorial video completed" />}
        </Box>
      )}
    </Box>
  );
};
