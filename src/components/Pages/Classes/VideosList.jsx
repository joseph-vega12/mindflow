import { Flex, Text } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import React from 'react';

import { Icon } from 'components/common';

export const VideosList = ({ videos, watchedVideos, currentVideo, refetch }) => {
  const watched = {};

  const navigate = useNavigate();

  watchedVideos?.map((vid) => {
    refetch();
    return Object.assign(watched, vid);
  });

  return videos.map(({ mediaid, time, title }) => {
    const isWatched = watched[mediaid];
    const isCurrentVideo = currentVideo === mediaid;
    return (
      <Flex
        key={mediaid}
        direction="row"
        alignItems="center"
        py={3}
        px={{ base: 1, md: 2 }}
        pr={{ base: 2, md: 4 }}
        gap={{ base: 2, md: 3 }}
        minW={0}
        w="100%"
        onClick={() => navigate(`/training/${mediaid}`)}
        _hover={{ bg: 'blue.100' }}
        borderBottomWidth={1}
        borderBottomColor="gray.500"
        bg={isCurrentVideo ? 'gray.100' : ''}
        borderBottomStyle="solid"
        cursor="pointer"
      >
        <Icon
          name="play-circle"
          size="lg"
          flexShrink={0}
          color={isWatched ? 'green.500' : 'blue.500'}
        />
        <Text
          flex="1"
          minW={0}
          mb={0}
          fontSize={{ base: 'sm', md: 'md' }}
          lineHeight="short"
          color={isCurrentVideo ? 'gray.500' : 'gray.600'}
          noOfLines={2}
        >
          {title}
        </Text>
        <Text mb={0} flexShrink={0} fontSize={{ base: 'sm', md: 'md' }} color="gray.600" whiteSpace="nowrap">
          {time}
        </Text>
      </Flex>
    );
  });
};
