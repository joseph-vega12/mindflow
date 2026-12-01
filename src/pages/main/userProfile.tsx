import React, { FC, useMemo } from 'react';

import {
  Button,
  chakra,
  Flex as ChakraFlex,
  Divider,
  FormLabel,
  Input,
  Select,
  SimpleGrid,
  Text
} from '@chakra-ui/react';
import { capitalize } from 'lodash';
import { Controller, useForm } from 'react-hook-form';
import { db, auth as firebaseAuth } from 'lib/firebase/firebaseInit';
import { toast } from 'react-toastify';
import { useMutation } from 'react-query';
import { withMask } from 'use-mask-input';

import { DifficultLevel, difficultTestTypeRelation, UserDetails } from 'types';

import { useAuthContext, useFirebaseContext } from 'lib/firebase';

import { BasePage, BasePageTitle } from 'components/layout/Pages';
import { ImageUpload } from 'components/common';
import { doc, updateDoc } from 'firebase/firestore';

type AllowedUpdateFields = Omit<UserDetails, 'activity' | 'admin' | 'hasAlreadyPayed'> & {
  currentPassword?: string;
  newPassword?: string;
};

interface UserProfilePageProps {}

export const UserProfilePage: FC<UserProfilePageProps> = () => {
  const { auth } = useFirebaseContext();
  const { user, refetchUserDetails } = useAuthContext();

  const { register, watch, handleSubmit, getValues, control, setValue } = useForm<AllowedUpdateFields>({
    defaultValues: user?.userDetails
  });

  const difficultLevel = watch('difficultLevel') as DifficultLevel;

  const testTypes = useMemo(() => {
    return difficultTestTypeRelation[difficultLevel] ?? [];
  }, [difficultLevel]);

  const { mutate: updateUserMutation, isLoading } = useMutation(async () => {
    const updateValues: AllowedUpdateFields = getValues();

    try {
      const userRef = doc(db, 'users', user?.uid);
      await updateDoc(userRef, { ...updateValues, picture: updateValues.picture ? updateValues.picture : null });

      if (updateValues.currentPassword && updateValues.newPassword) {
        const credential = firebaseAuth.EmailAuthProvider.credential(
          auth.currentUser.email,
          updateValues.currentPassword
        );

        await auth.currentUser.reauthenticateWithCredential(credential);
        await auth.currentUser.updatePassword(updateValues.newPassword);

        setValue('currentPassword', updateValues.newPassword);
      }

      refetchUserDetails();

      toast.success('Your profile has been updated');
    } catch (error) {
      toast.error('An error has occurred, try  again!');
    }
  });

  const onSubmit = () => {
    updateUserMutation();
  };

  const cleverUserId = user?.userDetails?.cleverUserId;
  const isCleverUser = Boolean(cleverUserId);

  return (
    <BasePage spacing="md" minW={0} maxW="100%" overflow="hidden">
      <BasePageTitle title="Profile" paddingBottom="md" />
      <chakra.form
        display="flex"
        alignItems="stretch"
        flexDirection="column"
        margin="auto"
        onSubmit={handleSubmit(onSubmit)}
        w="100%"
        minW={0}
        maxW={{ base: '100%', xl: '80%' }}
      >
        <ChakraFlex width="100%" minW={0} alignItems="stretch" flexDirection="column">
          <ChakraFlex width="100%" minW={0} alignItems="center" my={4} gap={3}>
            <Text
              color="blue.500"
              fontSize={{ base: 'lg', md: 'xl' }}
              fontWeight="bold"
              whiteSpace="nowrap"
              flexShrink={0}
            >
              Personal data
            </Text>
            <Divider borderColor="teal.500" minW={0} />
          </ChakraFlex>

          <SimpleGrid width="100%" minW={0} columns={{ base: 1, md: isCleverUser ? 1 : 2 }} gap={{ base: 4, md: 'md' }}>
            {!isCleverUser && (
              <ChakraFlex flexDirection="column" minW={0}>
                <FormLabel>Profile picture</FormLabel>
                <Controller
                  name="picture"
                  control={control}
                  disabled={isLoading}
                  render={({ field: { value, onChange } }) => (
                    <ImageUpload
                      height={{ base: '220px', md: '280px', lg: '328px' }}
                      w="100%"
                      minW={0}
                      value={value}
                      imageName={user?.uid?.toString()}
                      onChange={(imageUrl) => onChange(imageUrl)}
                    />
                  )}
                />
              </ChakraFlex>
            )}
            {isCleverUser ? (
              <ChakraFlex flexDirection="column" minW={0}>
                <FormLabel>Clever User ID</FormLabel>
                <Input disabled value={cleverUserId ?? ''} isReadOnly borderColor="gray.500" />
              </ChakraFlex>
            ) : (
              <SimpleGrid gap={3} minW={0}>
                <ChakraFlex width="100%" minW={0} alignItems="stretch" gap={3}>
                  <ChakraFlex width="100%" minW={0} flexDirection="column">
                    <FormLabel fontSize={{ base: 'sm', md: 'md' }}>First name</FormLabel>
                    <Input
                      type="firstName"
                      name="firstName"
                      {...register('firstName')}
                      disabled={isLoading}
                      borderColor="gray.500"
                    />
                  </ChakraFlex>
                  <ChakraFlex width="100%" minW={0} flexDirection="column">
                    <FormLabel fontSize={{ base: 'sm', md: 'md' }}>Last name</FormLabel>
                    <Input
                      type="lastName"
                      name="lastName"
                      {...register('lastName')}
                      disabled={isLoading}
                      borderColor="gray.500"
                    />
                  </ChakraFlex>
                </ChakraFlex>
                <ChakraFlex width="100%" minW={0} alignItems="stretch" gap={3}>
                  <ChakraFlex width="100%" minW={0} flexDirection="column">
                    <FormLabel fontSize={{ base: 'sm', md: 'md' }}>Email</FormLabel>
                    <Input type="email" name="email" {...register('email')} disabled borderColor="gray.500" />
                  </ChakraFlex>
                  <ChakraFlex width="100%" minW={0} flexDirection="column">
                    <FormLabel fontSize={{ base: 'sm', md: 'md' }}>Phone</FormLabel>
                    <Input
                      required
                      name="phone"
                      height="40px"
                      paddingX="md"
                      border="sm"
                      borderRadius="md"
                      borderColor="gray.500"
                      transitionDuration="0.3s"
                      _focus={{
                        outlineColor: 'blue.500'
                      }}
                      disabled={isLoading}
                      ref={withMask('9999999999999')}
                      {...register('phone')}
                      style={{ border: '1px solid #999' }}
                    />
                  </ChakraFlex>
                </ChakraFlex>
                <ChakraFlex width="100%" minW={0} alignItems="stretch" gap={3}>
                  <ChakraFlex width="100%" minW={0} flexDirection="column">
                    <FormLabel fontSize={{ base: 'sm', md: 'md' }}>Current password</FormLabel>
                    <Input type="password" name="currentPassword" {...register('currentPassword')} />
                  </ChakraFlex>
                  <ChakraFlex width="100%" minW={0} flexDirection="column">
                    <FormLabel fontSize={{ base: 'sm', md: 'md' }}>New password</FormLabel>
                    <Input type="password" name="newPassword" {...register('newPassword')} />
                  </ChakraFlex>
                </ChakraFlex>
              </SimpleGrid>
            )}
          </SimpleGrid>
        </ChakraFlex>

        {!isCleverUser && (
          <>
            <ChakraFlex width="100%" minW={0} alignItems="stretch" flexDirection="column">
              <ChakraFlex width="100%" minW={0} alignItems="center" mt={6} mb={4} gap={3}>
                <Text
                  color="blue.500"
                  fontSize={{ base: 'lg', md: 'xl' }}
                  fontWeight="bold"
                  whiteSpace="nowrap"
                  flexShrink={0}
                >
                  Account Data
                </Text>
                <Divider borderColor="teal.500" minW={0} />
              </ChakraFlex>
              <SimpleGrid width="100%" minW={0} columns={2} gap={3}>
                <ChakraFlex flexDirection="column" minW={0}>
                  <FormLabel fontSize={{ base: 'sm', md: 'md' }}>School/Business Example</FormLabel>
                  <Input disabled name="schoolName" borderColor="gray.500" {...register('schoolName')} />
                </ChakraFlex>
                <ChakraFlex flexDirection="column" minW={0}>
                  <FormLabel fontSize={{ base: 'sm', md: 'md' }}>Exam date</FormLabel>
                  <Input disabled type="date" name="examDate" borderColor="gray.500" {...register('examDate')} />
                </ChakraFlex>
                <ChakraFlex width="100%" minW={0} flexDirection="column">
                  <FormLabel fontSize={{ base: 'sm', md: 'md' }}>Difficult level</FormLabel>
                  <Select
                    type="difficultLevel"
                    name="difficultLevel"
                    {...register('difficultLevel')}
                    isDisabled={true}
                    defaultValue=""
                  >
                    <option value="" disabled>
                      Not selected
                    </option>
                    {Object.keys(difficultTestTypeRelation).map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </Select>
                </ChakraFlex>
                <ChakraFlex width="100%" minW={0} flexDirection="column">
                  <FormLabel fontSize={{ base: 'sm', md: 'md' }}>Test type</FormLabel>
                  <Select name="testType" {...register('testType')} isDisabled={true} defaultValue="">
                    <option value="" disabled>
                      Not selected
                    </option>
                    {testTypes.map((testType) => (
                      <option key={testType} value={testType}>
                        {capitalize(testType.replace(/[-|_]/gi, ' '))}
                      </option>
                    ))}
                  </Select>
                </ChakraFlex>
              </SimpleGrid>
            </ChakraFlex>
            <ChakraFlex
              width="100%"
              minW={0}
              justifyContent={{ base: 'stretch', md: 'flex-end' }}
              mt={8}
            >
              <Button
                colorScheme="green"
                type="submit"
                borderRadius="sm"
                disabled={isLoading}
                shadow="md"
                w={{ base: '100%', md: 'auto' }}
              >
                Save changes
              </Button>
            </ChakraFlex>
          </>
        )}
      </chakra.form>
    </BasePage>
  );
};
