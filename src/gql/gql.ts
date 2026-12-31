/* eslint-disable */
import * as types from './graphql';
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n  query CohortContent($id: ID!) {\n    cohort(id: $id) {\n      id\n      chapters {\n        id\n        title\n        activities {\n          id\n          title\n          item {\n            __typename\n          }\n        }\n      }\n    }\n  }\n": typeof types.CohortContentDocument,
    "\n  mutation CreateChapter($cohortId: ID!, $title: String!) {\n    createChapter(cohortId: $cohortId, title: $title) {\n      chapter { id }\n      errors { field message }\n    }\n  }\n": typeof types.CreateChapterDocument,
    "\n  mutation CreateActivity($chapterId: ID!, $title: String!, $kind: ActivityKind!) {\n    createActivity(chapterId: $chapterId, title: $title, kind: $kind) {\n      activity { id }\n      errors { field message }\n    }\n  }\n": typeof types.CreateActivityDocument,
    "\n  mutation UpdateActivity($id: ID!, $title: String!) {\n    updateActivity(id: $id, title: $title) {\n      activity { id title }\n      errors { field message }\n    }\n  }\n": typeof types.UpdateActivityDocument,
    "\n  mutation DeleteChapter($id: ID!) {\n    deleteChapter(id: $id) { id }\n  }\n": typeof types.DeleteChapterDocument,
    "\n  mutation DeleteActivity($id: ID!) {\n    deleteActivity(id: $id) { id }\n  }\n": typeof types.DeleteActivityDocument,
    "\n  mutation CreateCohort($title: String!, $description: String) {\n    createCohort(title: $title, description: $description) {\n      cohort {\n        id\n        title\n      }\n      errors {\n        field\n        message\n      }\n    }\n  }\n": typeof types.CreateCohortDocument,
    "\n  mutation UpdateCohort($id: ID!, $title: String!, $description: String) {\n    updateCohort(id: $id, title: $title, description: $description) {\n      cohort {\n        id\n        title\n      }\n      errors {\n        field\n        message\n      }\n    }\n  }\n": typeof types.UpdateCohortDocument,
    "\n  query CohortPricing($id: ID!) {\n    cohort(id: $id) {\n      id\n      pricePaise\n      capacity\n      maxCapacity\n      studentCount\n      canCharge\n    }\n  }\n": typeof types.CohortPricingDocument,
    "\n  mutation UpdateCohortPricing($id: ID!, $pricePaise: Int!, $capacity: Int) {\n    updateCohort(id: $id, pricePaise: $pricePaise, capacity: $capacity) {\n      cohort { id pricePaise capacity }\n      errors { field message }\n    }\n  }\n": typeof types.UpdateCohortPricingDocument,
    "\n  query CohortReview($id: ID!) {\n    cohort(id: $id) {\n      id\n      title\n      description\n      imageUrl\n      pricePaise\n      capacity\n      status\n      joinUrl\n      chapters {\n        id\n        title\n        activities { id }\n      }\n    }\n  }\n": typeof types.CohortReviewDocument,
    "\n  mutation SubmitCohort($id: ID!) {\n    submitCohort(id: $id) {\n      cohort { id status joinUrl }\n      errors { field message }\n    }\n  }\n": typeof types.SubmitCohortDocument,
    "\n  query Profile {\n    viewer {\n      id\n      email\n      name\n    }\n  }\n": typeof types.ProfileDocument,
    "\n  mutation UpdateProfile($name: String!) {\n    updateProfile(name: $name) {\n      viewer {\n        id\n        name\n      }\n      errors {\n        field\n        message\n      }\n    }\n  }\n": typeof types.UpdateProfileDocument,
    "\n  query Assignment($cohortId: ID!, $id: ID!) {\n    cohort(id: $cohortId) { id title canEdit }\n    activity(id: $id) {\n      id\n      title\n      item {\n        __typename\n        ... on Assignment { instructions status }\n      }\n    }\n  }\n": typeof types.AssignmentDocument,
    "\n  mutation RenameAssignment($id: ID!, $title: String!) {\n    updateActivity(id: $id, title: $title) {\n      errors { field message }\n    }\n  }\n": typeof types.RenameAssignmentDocument,
    "\n  mutation UpdateAssignment($id: ID!, $instructions: String!) {\n    updateAssignment(id: $id, instructions: $instructions) {\n      errors { field message }\n    }\n  }\n": typeof types.UpdateAssignmentDocument,
    "\n  mutation PublishAssignment($id: ID!) {\n    publishAssignment(id: $id) {\n      errors { field message }\n    }\n  }\n": typeof types.PublishAssignmentDocument,
    "\n  query CohortRecordings($id: ID!) {\n    cohort(id: $id) {\n      id\n      title\n      liveSessions { id startedAt recordings { id ready } }\n    }\n  }\n": typeof types.CohortRecordingsDocument,
    "\n  query CohortsList {\n    cohorts {\n      id\n      title\n      imageUrl\n      startsAt\n      endsAt\n      scheduleStatus\n      updatedAt\n    }\n  }\n": typeof types.CohortsListDocument,
    "\n  query CohortDetail($id: ID!) {\n    cohort(id: $id) {\n      id\n      title\n      description\n      imageUrl\n      startsAt\n      endsAt\n      scheduleStatus\n      studentCount\n      pricePaise\n      capacity\n      status\n      joinUrl\n      canEdit\n      liveSession { id status }\n      liveSessions { id recordings { id ready } }\n      chapters {\n        id\n        title\n        activities {\n          id\n          title\n          item {\n            __typename\n            ... on Lesson { durationMinutes }\n            ... on Quiz { opensAt durationMinutes }\n            ... on Assignment { dueAt }\n            ... on LiveSession { id status scheduledStartAt scheduledEndAt recordings { id status } }\n          }\n        }\n      }\n    }\n  }\n": typeof types.CohortDetailDocument,
    "\n  query GoLive($cohortId: ID!, $activityId: ID!) {\n    cohort(id: $cohortId) {\n      id\n      title\n      canEdit\n    }\n    activity(id: $activityId) {\n      id\n      title\n      item {\n        __typename\n        ... on LiveSession { id status }\n      }\n    }\n  }\n": typeof types.GoLiveDocument,
    "\n  query Watch($id: ID!) {\n    cohort(id: $id) {\n      id\n      title\n      liveSession { id status }\n    }\n  }\n": typeof types.WatchDocument,
};
const documents: Documents = {
    "\n  query CohortContent($id: ID!) {\n    cohort(id: $id) {\n      id\n      chapters {\n        id\n        title\n        activities {\n          id\n          title\n          item {\n            __typename\n          }\n        }\n      }\n    }\n  }\n": types.CohortContentDocument,
    "\n  mutation CreateChapter($cohortId: ID!, $title: String!) {\n    createChapter(cohortId: $cohortId, title: $title) {\n      chapter { id }\n      errors { field message }\n    }\n  }\n": types.CreateChapterDocument,
    "\n  mutation CreateActivity($chapterId: ID!, $title: String!, $kind: ActivityKind!) {\n    createActivity(chapterId: $chapterId, title: $title, kind: $kind) {\n      activity { id }\n      errors { field message }\n    }\n  }\n": types.CreateActivityDocument,
    "\n  mutation UpdateActivity($id: ID!, $title: String!) {\n    updateActivity(id: $id, title: $title) {\n      activity { id title }\n      errors { field message }\n    }\n  }\n": types.UpdateActivityDocument,
    "\n  mutation DeleteChapter($id: ID!) {\n    deleteChapter(id: $id) { id }\n  }\n": types.DeleteChapterDocument,
    "\n  mutation DeleteActivity($id: ID!) {\n    deleteActivity(id: $id) { id }\n  }\n": types.DeleteActivityDocument,
    "\n  mutation CreateCohort($title: String!, $description: String) {\n    createCohort(title: $title, description: $description) {\n      cohort {\n        id\n        title\n      }\n      errors {\n        field\n        message\n      }\n    }\n  }\n": types.CreateCohortDocument,
    "\n  mutation UpdateCohort($id: ID!, $title: String!, $description: String) {\n    updateCohort(id: $id, title: $title, description: $description) {\n      cohort {\n        id\n        title\n      }\n      errors {\n        field\n        message\n      }\n    }\n  }\n": types.UpdateCohortDocument,
    "\n  query CohortPricing($id: ID!) {\n    cohort(id: $id) {\n      id\n      pricePaise\n      capacity\n      maxCapacity\n      studentCount\n      canCharge\n    }\n  }\n": types.CohortPricingDocument,
    "\n  mutation UpdateCohortPricing($id: ID!, $pricePaise: Int!, $capacity: Int) {\n    updateCohort(id: $id, pricePaise: $pricePaise, capacity: $capacity) {\n      cohort { id pricePaise capacity }\n      errors { field message }\n    }\n  }\n": types.UpdateCohortPricingDocument,
    "\n  query CohortReview($id: ID!) {\n    cohort(id: $id) {\n      id\n      title\n      description\n      imageUrl\n      pricePaise\n      capacity\n      status\n      joinUrl\n      chapters {\n        id\n        title\n        activities { id }\n      }\n    }\n  }\n": types.CohortReviewDocument,
    "\n  mutation SubmitCohort($id: ID!) {\n    submitCohort(id: $id) {\n      cohort { id status joinUrl }\n      errors { field message }\n    }\n  }\n": types.SubmitCohortDocument,
    "\n  query Profile {\n    viewer {\n      id\n      email\n      name\n    }\n  }\n": types.ProfileDocument,
    "\n  mutation UpdateProfile($name: String!) {\n    updateProfile(name: $name) {\n      viewer {\n        id\n        name\n      }\n      errors {\n        field\n        message\n      }\n    }\n  }\n": types.UpdateProfileDocument,
    "\n  query Assignment($cohortId: ID!, $id: ID!) {\n    cohort(id: $cohortId) { id title canEdit }\n    activity(id: $id) {\n      id\n      title\n      item {\n        __typename\n        ... on Assignment { instructions status }\n      }\n    }\n  }\n": types.AssignmentDocument,
    "\n  mutation RenameAssignment($id: ID!, $title: String!) {\n    updateActivity(id: $id, title: $title) {\n      errors { field message }\n    }\n  }\n": types.RenameAssignmentDocument,
    "\n  mutation UpdateAssignment($id: ID!, $instructions: String!) {\n    updateAssignment(id: $id, instructions: $instructions) {\n      errors { field message }\n    }\n  }\n": types.UpdateAssignmentDocument,
    "\n  mutation PublishAssignment($id: ID!) {\n    publishAssignment(id: $id) {\n      errors { field message }\n    }\n  }\n": types.PublishAssignmentDocument,
    "\n  query CohortRecordings($id: ID!) {\n    cohort(id: $id) {\n      id\n      title\n      liveSessions { id startedAt recordings { id ready } }\n    }\n  }\n": types.CohortRecordingsDocument,
    "\n  query CohortsList {\n    cohorts {\n      id\n      title\n      imageUrl\n      startsAt\n      endsAt\n      scheduleStatus\n      updatedAt\n    }\n  }\n": types.CohortsListDocument,
    "\n  query CohortDetail($id: ID!) {\n    cohort(id: $id) {\n      id\n      title\n      description\n      imageUrl\n      startsAt\n      endsAt\n      scheduleStatus\n      studentCount\n      pricePaise\n      capacity\n      status\n      joinUrl\n      canEdit\n      liveSession { id status }\n      liveSessions { id recordings { id ready } }\n      chapters {\n        id\n        title\n        activities {\n          id\n          title\n          item {\n            __typename\n            ... on Lesson { durationMinutes }\n            ... on Quiz { opensAt durationMinutes }\n            ... on Assignment { dueAt }\n            ... on LiveSession { id status scheduledStartAt scheduledEndAt recordings { id status } }\n          }\n        }\n      }\n    }\n  }\n": types.CohortDetailDocument,
    "\n  query GoLive($cohortId: ID!, $activityId: ID!) {\n    cohort(id: $cohortId) {\n      id\n      title\n      canEdit\n    }\n    activity(id: $activityId) {\n      id\n      title\n      item {\n        __typename\n        ... on LiveSession { id status }\n      }\n    }\n  }\n": types.GoLiveDocument,
    "\n  query Watch($id: ID!) {\n    cohort(id: $id) {\n      id\n      title\n      liveSession { id status }\n    }\n  }\n": types.WatchDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query CohortContent($id: ID!) {\n    cohort(id: $id) {\n      id\n      chapters {\n        id\n        title\n        activities {\n          id\n          title\n          item {\n            __typename\n          }\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query CohortContent($id: ID!) {\n    cohort(id: $id) {\n      id\n      chapters {\n        id\n        title\n        activities {\n          id\n          title\n          item {\n            __typename\n          }\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateChapter($cohortId: ID!, $title: String!) {\n    createChapter(cohortId: $cohortId, title: $title) {\n      chapter { id }\n      errors { field message }\n    }\n  }\n"): (typeof documents)["\n  mutation CreateChapter($cohortId: ID!, $title: String!) {\n    createChapter(cohortId: $cohortId, title: $title) {\n      chapter { id }\n      errors { field message }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateActivity($chapterId: ID!, $title: String!, $kind: ActivityKind!) {\n    createActivity(chapterId: $chapterId, title: $title, kind: $kind) {\n      activity { id }\n      errors { field message }\n    }\n  }\n"): (typeof documents)["\n  mutation CreateActivity($chapterId: ID!, $title: String!, $kind: ActivityKind!) {\n    createActivity(chapterId: $chapterId, title: $title, kind: $kind) {\n      activity { id }\n      errors { field message }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateActivity($id: ID!, $title: String!) {\n    updateActivity(id: $id, title: $title) {\n      activity { id title }\n      errors { field message }\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateActivity($id: ID!, $title: String!) {\n    updateActivity(id: $id, title: $title) {\n      activity { id title }\n      errors { field message }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteChapter($id: ID!) {\n    deleteChapter(id: $id) { id }\n  }\n"): (typeof documents)["\n  mutation DeleteChapter($id: ID!) {\n    deleteChapter(id: $id) { id }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteActivity($id: ID!) {\n    deleteActivity(id: $id) { id }\n  }\n"): (typeof documents)["\n  mutation DeleteActivity($id: ID!) {\n    deleteActivity(id: $id) { id }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateCohort($title: String!, $description: String) {\n    createCohort(title: $title, description: $description) {\n      cohort {\n        id\n        title\n      }\n      errors {\n        field\n        message\n      }\n    }\n  }\n"): (typeof documents)["\n  mutation CreateCohort($title: String!, $description: String) {\n    createCohort(title: $title, description: $description) {\n      cohort {\n        id\n        title\n      }\n      errors {\n        field\n        message\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateCohort($id: ID!, $title: String!, $description: String) {\n    updateCohort(id: $id, title: $title, description: $description) {\n      cohort {\n        id\n        title\n      }\n      errors {\n        field\n        message\n      }\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateCohort($id: ID!, $title: String!, $description: String) {\n    updateCohort(id: $id, title: $title, description: $description) {\n      cohort {\n        id\n        title\n      }\n      errors {\n        field\n        message\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query CohortPricing($id: ID!) {\n    cohort(id: $id) {\n      id\n      pricePaise\n      capacity\n      maxCapacity\n      studentCount\n      canCharge\n    }\n  }\n"): (typeof documents)["\n  query CohortPricing($id: ID!) {\n    cohort(id: $id) {\n      id\n      pricePaise\n      capacity\n      maxCapacity\n      studentCount\n      canCharge\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateCohortPricing($id: ID!, $pricePaise: Int!, $capacity: Int) {\n    updateCohort(id: $id, pricePaise: $pricePaise, capacity: $capacity) {\n      cohort { id pricePaise capacity }\n      errors { field message }\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateCohortPricing($id: ID!, $pricePaise: Int!, $capacity: Int) {\n    updateCohort(id: $id, pricePaise: $pricePaise, capacity: $capacity) {\n      cohort { id pricePaise capacity }\n      errors { field message }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query CohortReview($id: ID!) {\n    cohort(id: $id) {\n      id\n      title\n      description\n      imageUrl\n      pricePaise\n      capacity\n      status\n      joinUrl\n      chapters {\n        id\n        title\n        activities { id }\n      }\n    }\n  }\n"): (typeof documents)["\n  query CohortReview($id: ID!) {\n    cohort(id: $id) {\n      id\n      title\n      description\n      imageUrl\n      pricePaise\n      capacity\n      status\n      joinUrl\n      chapters {\n        id\n        title\n        activities { id }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SubmitCohort($id: ID!) {\n    submitCohort(id: $id) {\n      cohort { id status joinUrl }\n      errors { field message }\n    }\n  }\n"): (typeof documents)["\n  mutation SubmitCohort($id: ID!) {\n    submitCohort(id: $id) {\n      cohort { id status joinUrl }\n      errors { field message }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Profile {\n    viewer {\n      id\n      email\n      name\n    }\n  }\n"): (typeof documents)["\n  query Profile {\n    viewer {\n      id\n      email\n      name\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateProfile($name: String!) {\n    updateProfile(name: $name) {\n      viewer {\n        id\n        name\n      }\n      errors {\n        field\n        message\n      }\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateProfile($name: String!) {\n    updateProfile(name: $name) {\n      viewer {\n        id\n        name\n      }\n      errors {\n        field\n        message\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Assignment($cohortId: ID!, $id: ID!) {\n    cohort(id: $cohortId) { id title canEdit }\n    activity(id: $id) {\n      id\n      title\n      item {\n        __typename\n        ... on Assignment { instructions status }\n      }\n    }\n  }\n"): (typeof documents)["\n  query Assignment($cohortId: ID!, $id: ID!) {\n    cohort(id: $cohortId) { id title canEdit }\n    activity(id: $id) {\n      id\n      title\n      item {\n        __typename\n        ... on Assignment { instructions status }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RenameAssignment($id: ID!, $title: String!) {\n    updateActivity(id: $id, title: $title) {\n      errors { field message }\n    }\n  }\n"): (typeof documents)["\n  mutation RenameAssignment($id: ID!, $title: String!) {\n    updateActivity(id: $id, title: $title) {\n      errors { field message }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateAssignment($id: ID!, $instructions: String!) {\n    updateAssignment(id: $id, instructions: $instructions) {\n      errors { field message }\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateAssignment($id: ID!, $instructions: String!) {\n    updateAssignment(id: $id, instructions: $instructions) {\n      errors { field message }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation PublishAssignment($id: ID!) {\n    publishAssignment(id: $id) {\n      errors { field message }\n    }\n  }\n"): (typeof documents)["\n  mutation PublishAssignment($id: ID!) {\n    publishAssignment(id: $id) {\n      errors { field message }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query CohortRecordings($id: ID!) {\n    cohort(id: $id) {\n      id\n      title\n      liveSessions { id startedAt recordings { id ready } }\n    }\n  }\n"): (typeof documents)["\n  query CohortRecordings($id: ID!) {\n    cohort(id: $id) {\n      id\n      title\n      liveSessions { id startedAt recordings { id ready } }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query CohortsList {\n    cohorts {\n      id\n      title\n      imageUrl\n      startsAt\n      endsAt\n      scheduleStatus\n      updatedAt\n    }\n  }\n"): (typeof documents)["\n  query CohortsList {\n    cohorts {\n      id\n      title\n      imageUrl\n      startsAt\n      endsAt\n      scheduleStatus\n      updatedAt\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query CohortDetail($id: ID!) {\n    cohort(id: $id) {\n      id\n      title\n      description\n      imageUrl\n      startsAt\n      endsAt\n      scheduleStatus\n      studentCount\n      pricePaise\n      capacity\n      status\n      joinUrl\n      canEdit\n      liveSession { id status }\n      liveSessions { id recordings { id ready } }\n      chapters {\n        id\n        title\n        activities {\n          id\n          title\n          item {\n            __typename\n            ... on Lesson { durationMinutes }\n            ... on Quiz { opensAt durationMinutes }\n            ... on Assignment { dueAt }\n            ... on LiveSession { id status scheduledStartAt scheduledEndAt recordings { id status } }\n          }\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query CohortDetail($id: ID!) {\n    cohort(id: $id) {\n      id\n      title\n      description\n      imageUrl\n      startsAt\n      endsAt\n      scheduleStatus\n      studentCount\n      pricePaise\n      capacity\n      status\n      joinUrl\n      canEdit\n      liveSession { id status }\n      liveSessions { id recordings { id ready } }\n      chapters {\n        id\n        title\n        activities {\n          id\n          title\n          item {\n            __typename\n            ... on Lesson { durationMinutes }\n            ... on Quiz { opensAt durationMinutes }\n            ... on Assignment { dueAt }\n            ... on LiveSession { id status scheduledStartAt scheduledEndAt recordings { id status } }\n          }\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GoLive($cohortId: ID!, $activityId: ID!) {\n    cohort(id: $cohortId) {\n      id\n      title\n      canEdit\n    }\n    activity(id: $activityId) {\n      id\n      title\n      item {\n        __typename\n        ... on LiveSession { id status }\n      }\n    }\n  }\n"): (typeof documents)["\n  query GoLive($cohortId: ID!, $activityId: ID!) {\n    cohort(id: $cohortId) {\n      id\n      title\n      canEdit\n    }\n    activity(id: $activityId) {\n      id\n      title\n      item {\n        __typename\n        ... on LiveSession { id status }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Watch($id: ID!) {\n    cohort(id: $id) {\n      id\n      title\n      liveSession { id status }\n    }\n  }\n"): (typeof documents)["\n  query Watch($id: ID!) {\n    cohort(id: $id) {\n      id\n      title\n      liveSession { id status }\n    }\n  }\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;