import React, { FC } from 'react';

import {
  Avatar as ChakraAvatar,
  AvatarBadge as ChakraAvatarBadge,
  Flex as ChakraFlex,
  Grid as ChakraGrid,
  Menu as ChakraMenu,
  MenuButton as ChakraMenuButton,
  MenuItem as ChakraMenuItem,
  MenuList as ChakraMenuList,
  Text as ChakraText
} from '@chakra-ui/react';
import { useMatch, useNavigate } from 'react-router-dom';

import { BineuralBeatsPlayer } from 'components/common/BineuralBeats';
import { Icon } from 'components/common';

import { useAuthContext } from 'lib/firebase';

import { IconName } from 'types';
import { PeopleOnline } from 'components/common/PeopleOnline';

const socialMedias: {
  link: string;
  icon: IconName;
}[] = [
  {
    link: 'https://www.facebook.com/mindflow.speedreading',
    icon: 'facebook'
  },
  {
    link: 'https://www.instagram.com/mindflow.speedreading',
    icon: 'instagram'
  },
  {
    link: 'https://twitter.com/mindflowreading',
    icon: 'twitter'
  }
];

interface HeaderProps {
  isPublic?: boolean;
}

export const Header: FC<HeaderProps> = ({ isPublic }) => {
  const { user, signOut } = useAuthContext();

  const navigate = useNavigate();
  const isDiagnostic = useMatch('/diagnostics/:diagnosticId');

  const matchOwner = useMatch('/owner');
  const matchBusiness = useMatch('/business');
  const matchReports = useMatch('/reports');

  const isOwner = matchOwner || matchBusiness || matchReports;

  const profileMenu = !isPublic && (
    <ChakraFlex alignItems="center" justifyContent="flex-end" flexShrink={0} gap={{ base: 1.5, md: 2 }}>
      <ChakraText whiteSpace="nowrap" fontSize={{ base: 'xs', sm: 'sm', lg: 'md' }} color="orange.500">
        Level {user?.userDetails.level ?? 1}
      </ChakraText>
      <ChakraText
        display={{ base: 'none', md: 'block' }}
        whiteSpace="nowrap"
        fontSize={{ base: 'sm', lg: 'md' }}
        fontWeight="bold"
        color="gray.500"
      >
        Level{' '}
        <ChakraText as="span" textTransform="uppercase">
          {user?.userDetails.currentLevel}
        </ChakraText>
      </ChakraText>

      <ChakraMenu>
        <ChakraMenuButton>
          <ChakraAvatar
            width={{ base: '32px', sm: '36px', lg: '40px' }}
            height={{ base: '32px', sm: '36px', lg: '40px' }}
            src={user?.userDetails?.picture ?? undefined}
          >
            <ChakraAvatarBadge bottom="30px" boxSize={{ base: '0.9rem', lg: '1.2rem' }} bg="green.500" />
          </ChakraAvatar>
        </ChakraMenuButton>
        <ChakraMenuList borderRadius="md" border="sm" borderColor="gray.200" boxShadow="none">
          <ChakraMenuItem color="blue.500" onClick={() => navigate('/profile')}>
            Profile
          </ChakraMenuItem>
          <ChakraMenuItem
            color="blue.500"
            onClick={() => {
              signOut();
              navigate('/login');
            }}
          >
            Logout
          </ChakraMenuItem>
        </ChakraMenuList>
      </ChakraMenu>
    </ChakraFlex>
  );

  if (isPublic) {
    return (
      <ChakraGrid
        w="100%"
        minW={0}
        alignItems="center"
        templateColumns={{ base: '1fr', lg: 'auto minmax(0, 1fr)' }}
        gap={4}
      >
        <ChakraFlex alignItems="flex-end" minW={0}>
          <Icon
            marginRight="sm"
            name="mind-flow-full-logo"
            width="250px"
            maxW="100%"
            height="30px"
            cursor="pointer"
            onClick={() => navigate('/')}
          />
          <ChakraFlex>
            {socialMedias.map((social, idx) => (
              <Icon
                size="sm"
                color="blue.500"
                cursor="pointer"
                key={idx}
                name={social.icon}
                _notLast={{ marginRight: 'sm' }}
                onClick={() => window.open(social.link, '_blank')}
              />
            ))}
          </ChakraFlex>
        </ChakraFlex>
        <ChakraFlex justifyContent="flex-end" minW={0} gap={4} overflow="hidden">
          <ChakraFlex display={{ base: 'none', xl: 'flex' }} alignItems="center" minW={0}>
            <Icon marginRight="sm" size="sm" name="mail" flexShrink={0} />
            <ChakraText color="gray.600" fontWeight="bold" fontSize="md" isTruncated>
              business@mindflowspeedreading.com
            </ChakraText>
          </ChakraFlex>
          <ChakraFlex alignItems="center" minW={0}>
            <Icon marginRight="sm" size="sm" name="mail" flexShrink={0} />
            <ChakraText color="gray.600" fontWeight="bold" fontSize="md" isTruncated>
              support@mindflowspeedreading.com
            </ChakraText>
          </ChakraFlex>
        </ChakraFlex>
      </ChakraGrid>
    );
  }

  return (
    <ChakraGrid
      w="100%"
      minW={0}
      maxW="100%"
      alignItems="center"
      columnGap={{ base: 2, sm: 3, lg: 4, xl: 6 }}
      templateColumns={{
        base: 'auto minmax(0, 1fr) auto',
        lg: 'auto minmax(140px, 1fr) auto'
      }}
    >
      <ChakraFlex alignItems="flex-end" flexShrink={0} minW={0}>
        <Icon
          marginRight={{ base: 0, lg: 'sm' }}
          name="mind-flow-full-logo"
          width={{ base: '96px', sm: '120px', md: '160px', lg: '200px', xl: '250px' }}
          maxW="100%"
          height={{ base: '22px', sm: '24px', lg: '30px' }}
          cursor="pointer"
          onClick={() => navigate('/')}
        />
        <ChakraFlex display={{ base: 'none', xl: 'flex' }}>
          {socialMedias.map((social, idx) => (
            <Icon
              size="sm"
              color="blue.500"
              cursor="pointer"
              key={idx}
              name={social.icon}
              _notLast={{ marginRight: 'sm' }}
              onClick={() => window.open(social.link, '_blank')}
            />
          ))}
        </ChakraFlex>
      </ChakraFlex>

      <ChakraFlex w="100%" minW={0} overflow="hidden" justifyContent="center" px={{ base: 1, md: 2 }}>
        {!isDiagnostic && !isOwner && <BineuralBeatsPlayer />}
        {isOwner && <PeopleOnline isLoading={true} />}
      </ChakraFlex>

      {profileMenu}
    </ChakraGrid>
  );
};
