import React, { FC } from 'react';

import {
  chakra,
  Button as ChakraButton,
  Flex as ChakraFlex,
  FormLabel as ChakraFormLabel,
  Heading as ChakraHeading,
  Input as ChakraInput,
  Select as ChakraSelect,
  SimpleGrid as ChakraSimpleGrid,
  Spinner as ChakraSpinner,
  Text as ChakraText
} from '@chakra-ui/react';
import { useForm } from 'react-hook-form';
import { withMask } from "use-mask-input"

import {
  DifficultLevel,
  difficultTestTypeRelation,
  TestType,
  WhereDidYouHearAboutUs,
  whereDidYouHearAboutUsOptions
} from 'types';

import {
  currentLevelsOptions,
  currentLevelTestTypes,
  SelectedUserFields,
  SubmitValues,
  userSubmitSchema
} from './index';

import { Icon } from 'components/common';
import { toast } from 'react-toastify';


const WHERE_DID_YOU_HEAR_ABOUT_US_DESCRIPTIVE_OPTIONS: WhereDidYouHearAboutUs[] = [
  'consultant',
  'former',
  'test_prep_company',
  'dominate_prep',
  'tutor',
  'online_course',
  'school',
  'teacher',
  'club',
  'other'
];

interface SubmittedValues {
  user: SelectedUserFields;
  password: string;
}

interface ActivateLicenseFormProps {
  isLoading: boolean;
  defaultValues?: SubmittedValues;
  onSubmit: (values: SubmittedValues) => void;
}

export const ActivateLicenseForm: FC<ActivateLicenseFormProps> = ({ isLoading, onSubmit }) => {
  const {
    handleSubmit,
    register,
    watch,
    control,
    formState: { isValid }
  } = useForm<
    SelectedUserFields & {
      password: string;
    }
  >({
    defaultValues: {
      whereDidYouHearAboutUs: 'other',
      currentLevel: 'college',
      testType: 'gmat'
    }
  });

  const formValues = watch();

  const testTypes = currentLevelTestTypes[formValues.currentLevel as DifficultLevel] ?? [];

  const getValidatedTestType = (level: DifficultLevel, testType: TestType | 'no_test'): TestType => {
    if (['esl', 'toefl'].includes(testType)) return 'sat';

    if (testType === 'no_test') {
      const testTypeByLevel: Record<string, TestType> = {
        high_school: 'sat',
        college: 'gmat',
        adult: 'gmat'
      };

      return testTypeByLevel[level] || 'ssat';
    }

    return testType;
  };

  const handleFormSubmit = (fields: SubmitValues) => {
    const result = userSubmitSchema.validate(fields, { abortEarly: true });

    if (result.error) {
      return toast.error(result.error.message);
    }

    const values = result.value as SubmitValues;
    const password = values.password;

    delete values.password;

    const existingLevel = Object.keys(difficultTestTypeRelation).includes(values.currentLevel);

    // @ts-ignore
    values.difficultLevel = existingLevel ? values.currentLevel : 'adult';

    const submittedValues: SubmittedValues = {
      password,
      user: {
        ...values,
        testType: getValidatedTestType(values.difficultLevel, values.testType)
      }
    };

    onSubmit(submittedValues);
  };

  return (
    <ChakraFlex
      w="100%"
      maxW={{ base: '100%', md: '48rem', lg: '56rem' }}
      flexDirection="column"
      boxShadow="lg"
      borderRadius="lg"
      bgColor="white"
    >
      <ChakraFlex
        alignItems={{ base: 'flex-start', md: 'center' }}
        flexDirection={{ base: 'column', md: 'row' }}
        marginBottom="md"
        pt={{ base: 8, md: 12 }}
        px={{ base: 5, md: 10 }}
        gap={{ base: 3, md: 0 }}
      >
        <ChakraFlex marginRight={{ base: 0, md: 'xl' }} w={{ base: '100%', md: 'auto' }}>
          <Icon name="mind-flow-full-logo" height="40px" width="100%" />
        </ChakraFlex>

        <ChakraHeading mb={{ base: 0, md: 3 }} fontSize={{ base: 'xl', md: '2xl' }}>
          Welcome to MindFlow
        </ChakraHeading>
      </ChakraFlex>

      {isLoading ? (
        <ChakraFlex display="flex" justifyContent="center" alignItems="center" py="lg" mb="lg">
          <ChakraSpinner speed="0.8s" color="blue.800" boxSize="50px" thickness="4px" emptyColor="gray.100" />
        </ChakraFlex>
      ) : (
        <chakra.form onSubmit={handleSubmit(handleFormSubmit)}>
          <ChakraFlex flexDirection="column" py={{ base: 6, md: 16 }} px={{ base: 5, md: 10 }}>
            {/* Same desktop groupings kept inline on mobile to shorten the form */}
            <ChakraSimpleGrid columns={2} marginBottom="md" gap={{ base: 3, md: 'md' }}>
              <ChakraFlex flexDirection="column">
                <ChakraFormLabel fontSize={{ base: 'sm', md: 'md' }}>Email</ChakraFormLabel>
                <ChakraInput required type="email" name="email" size={{ base: 'sm', md: 'md' }} {...register("email")} borderColor="gray.500" />
              </ChakraFlex>

              <ChakraFlex flexDirection="column">
                <ChakraFormLabel fontSize={{ base: 'sm', md: 'md' }}>Password</ChakraFormLabel>
                <ChakraInput required type="password" name="password" size={{ base: 'sm', md: 'md' }} {...register("password")} borderColor="gray.500" />
              </ChakraFlex>

              <ChakraFlex flexDirection="column">
                <ChakraFormLabel fontSize={{ base: 'sm', md: 'md' }}>First name</ChakraFormLabel>
                <ChakraInput required type="firstName" name="firstName" size={{ base: 'sm', md: 'md' }} {...register("firstName")} borderColor="gray.500" />
              </ChakraFlex>

              <ChakraFlex flexDirection="column">
                <ChakraFormLabel fontSize={{ base: 'sm', md: 'md' }}>Last name</ChakraFormLabel>
                <ChakraInput required type="lastName" name="lastName" size={{ base: 'sm', md: 'md' }} {...register("lastName")} borderColor="gray.500" />
              </ChakraFlex>

              <ChakraFlex flexDirection="column">
                <ChakraFormLabel fontSize={{ base: 'sm', md: 'md' }}>Phone</ChakraFormLabel>
                <ChakraInput
                  required
                  name="phone"
                  size={{ base: 'sm', md: 'md' }}
                  height={{ base: '32px', md: '40px' }}
                  paddingX="md"
                  border="sm"
                  borderRadius="md"
                  borderColor="gray.500"
                  transitionDuration="0.3s"
                  _focus={{
                    outlineColor: 'blue.500'
                  }}
                  disabled={isLoading}
                  ref={withMask("9999999999999")}
                  {...register("phone")}
                  style={{ border: "1px solid #999" }}
                />
              </ChakraFlex>

              <ChakraFlex flexDirection="column">
                <ChakraFormLabel fontSize={{ base: 'sm', md: 'md' }}>School/Business</ChakraFormLabel>
                <ChakraInput required name="schoolName" size={{ base: 'sm', md: 'md' }} borderColor="gray.500" {...register("schoolName")} />
              </ChakraFlex>
            </ChakraSimpleGrid>

            <ChakraSimpleGrid columns={{ base: 2, md: 3 }} gap={{ base: 3, md: 'md' }}>
              <ChakraFlex flexDirection="column" gridColumn={{ base: '1 / -1', md: 'auto' }}>
                <ChakraFormLabel fontSize={{ base: 'sm', md: 'md' }}>Exam date</ChakraFormLabel>
                <ChakraInput required type="date" name="examDate" size={{ base: 'sm', md: 'md' }} borderColor="gray.500" {...register("examDate")} />
              </ChakraFlex>

              <ChakraFlex flexDirection="column">
                <ChakraFormLabel fontSize={{ base: 'sm', md: 'md' }}>Current level</ChakraFormLabel>
                <ChakraSelect
                  required
                  type="currentLevel"
                  size={{ base: 'sm', md: 'md' }}
                  borderColor="gray.500"
                  name="currentLevel"
                  defaultValue="college"
                  {...register("currentLevel")}
                >
                  <option value="" disabled>
                    Not selected
                  </option>
                  {Object.entries(currentLevelsOptions).map(([level, label]) => (
                    <option key={level} value={level}>
                      {label}
                    </option>
                  ))}
                </ChakraSelect>
              </ChakraFlex>

              <ChakraFlex flexDirection="column">
                <ChakraFormLabel fontSize={{ base: 'sm', md: 'md' }}>Test Type</ChakraFormLabel>
                <ChakraSelect required name="testType" size={{ base: 'sm', md: 'md' }} borderColor="gray.500" {...register("testType")} defaultValue="gmat">
                  <option value="no_test">No test</option>
                  {testTypes.map((test) => (
                    <option key={test} value={test}>
                      {test.toUpperCase()}
                    </option>
                  ))}
                </ChakraSelect>
              </ChakraFlex>
            </ChakraSimpleGrid>

            <ChakraText
              whiteSpace={{ base: 'normal', md: 'nowrap' }}
              marginRight="md"
              color="blue.500"
              pt={{ base: 3, md: 5 }}
              fontSize={{ base: 'sm', md: 'md' }}
            >
              *If your current or future program of study is not included as a choice, contact MindFlow at <br />
              <b>business@mindflowspeedreading.com</b> and we’ll recommend a study track
            </ChakraText>

            <ChakraFlex
              width="100%"
              alignItems={{ base: 'flex-start', md: 'center' }}
              flexDirection={{ base: 'column', md: 'row' }}
              marginY={{ base: 4, md: 'lg' }}
              gap={{ base: 2, md: 0 }}
            >
              <ChakraText whiteSpace={{ base: 'normal', md: 'nowrap' }} marginRight={{ base: 0, md: 'md' }} color="blue.500" fontSize={{ base: 'sm', md: 'md' }}>
                Where did you hear about us?
              </ChakraText>
              <ChakraFlex display={{ base: 'none', md: 'flex' }} width="100%" height="1px" backgroundColor="gray.500" />
            </ChakraFlex>

            <ChakraSimpleGrid columns={2} gap={{ base: 3, md: 'md' }}>
              <ChakraFlex flexDirection="column">
                <ChakraFormLabel fontSize={{ base: 'sm', md: 'md' }}>Select an option </ChakraFormLabel>
                <ChakraSelect
                  required
                  name="whereDidYouHearAboutUs"
                  size={{ base: 'sm', md: 'md' }}
                  borderColor="gray.500"
                  defaultValue="other"
                  {...register("whereDidYouHearAboutUs")}
                >
                  <option value="" disabled>
                    Not selected
                  </option>
                  {Object.entries(whereDidYouHearAboutUsOptions).map(([key, value]) => (
                    <option key={key} value={key}>
                      {value}
                    </option>
                  ))}
                </ChakraSelect>
              </ChakraFlex>

              {WHERE_DID_YOU_HEAR_ABOUT_US_DESCRIPTIVE_OPTIONS.includes(formValues.whereDidYouHearAboutUs) && (
                <ChakraFlex flexDirection="column">
                  <ChakraFormLabel fontSize={{ base: 'sm', md: 'md' }}>Where/Who?</ChakraFormLabel>
                  <ChakraInput
                    name="whereDidYouHearAboutUsObservation"
                    required
                    size={{ base: 'sm', md: 'md' }}
                    borderColor="gray.500"
                    {...register("whereDidYouHearAboutUsObservation")}
                  />
                </ChakraFlex>
              )}
            </ChakraSimpleGrid>
          </ChakraFlex>

          <ChakraFlex
            py={4}
            px={{ base: 5, md: 10 }}
            borderTop="sm"
            borderColor="gray.300"
            borderBottomRadius="lg"
            bgColor="gray.100"
            justifyContent="flex-end"
            alignItems="center"
          >
            <ChakraButton variant="solid" colorScheme="blue" type="submit" isDisabled={!isValid}>
              Activate license
            </ChakraButton>
          </ChakraFlex>
        </chakra.form>
      )}
    </ChakraFlex>
  );
};
