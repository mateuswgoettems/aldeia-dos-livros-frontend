/* eslint-disable */
import * as types from './graphql';
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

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
    "\n  mutation CreatePublicationForm($input: CreatePublicationInput!) {\n    createPublication(input: $input) {\n      id\n      title\n      publicationYear\n    }\n  }\n": typeof types.CreatePublicationFormDocument,
    "\n  mutation UpdatePublicationForm($id: Int!, $input: UpdatePublicationInput!) {\n    updatePublication(id: $id, input: $input) {\n      id\n      title\n      publicationYear\n    }\n  }\n": typeof types.UpdatePublicationFormDocument,
    "\n  mutation CreatePublicationTypeInline($input: CreatePublicationTypeInput!) {\n    createPublicationType(input: $input) {\n      id\n      description\n    }\n  }\n": typeof types.CreatePublicationTypeInlineDocument,
    "\n  query AuthorsForForm($name: String) {\n    authors(filter: { name: $name }) {\n      id\n      name\n    }\n  }\n": typeof types.AuthorsForFormDocument,
    "\n  mutation CreateAuthorInline($input: CreateAuthorInput!) {\n    createAuthor(input: $input) {\n      id\n      name\n    }\n  }\n": typeof types.CreateAuthorInlineDocument,
    "\n  mutation RemovePublicationCoverForm($publicationId: Int!) {\n    removePublicationCover(publicationId: $publicationId) {\n      id\n      coverUrl\n    }\n  }\n": typeof types.RemovePublicationCoverFormDocument,
    "\n  query LoansWithCode($pagination: PaginationInput, $filter: LoanFilterInput) {\n    loans(pagination: $pagination, filter: $filter) {\n      items {\n        id\n        copyId\n        loanDateTime\n        expectedReturnDate\n        isOverdue\n        returnDate\n        user { id fullName }\n        copy { id code publicationId status }\n      }\n      total\n      page\n      totalPages\n    }\n  }\n": typeof types.LoansWithCodeDocument,
    "\n  query OverdueLoansWithCode {\n    overdueLoans {\n      id\n      copyId\n      loanDateTime\n      expectedReturnDate\n      isOverdue\n      returnDate\n      user { id fullName }\n      copy { id code publicationId status }\n    }\n  }\n": typeof types.OverdueLoansWithCodeDocument,
    "fragment LoanFields on LoanObject {\n  id\n  loanDateTime\n  expectedReturnDate\n  isOverdue\n  returnDate\n  operatorId\n  copyId\n  userId\n  user {\n    id\n    fullName\n    email\n  }\n  copy {\n    id\n    status\n    publicationId\n  }\n  operator {\n    id\n    fullName\n  }\n  createdAt\n  updatedAt\n}": typeof types.LoanFieldsFragmentDoc,
    "fragment PublicationFields on PublicationObject {\n  id\n  title\n  publicationYear\n  isbn\n  publisher\n  edition\n  coverUrl\n  publicationTypeId\n  publicationType {\n    id\n    description\n  }\n  authors {\n    id\n    name\n  }\n  totalCopies\n  availableCopies\n  createdAt\n  updatedAt\n}": typeof types.PublicationFieldsFragmentDoc,
    "mutation Login($input: LoginInput!) {\n  login(input: $input) {\n    accessToken\n    refreshToken\n    entityType\n    role\n  }\n}\n\nmutation RefreshToken($token: String!) {\n  refreshToken(token: $token) {\n    accessToken\n    refreshToken\n    entityType\n    role\n  }\n}": typeof types.LoginDocument,
    "mutation CreatePublication($input: CreatePublicationInput!) {\n  createPublication(input: $input) {\n    id\n    title\n    publicationYear\n  }\n}\n\nmutation UpdatePublication($id: Int!, $input: UpdatePublicationInput!) {\n  updatePublication(id: $id, input: $input) {\n    id\n    title\n    publicationYear\n  }\n}\n\nmutation RemovePublication($id: Int!) {\n  removePublication(id: $id)\n}": typeof types.CreatePublicationDocument,
    "mutation CreateCopy($input: CreateCopyInput!) {\n  createCopy(input: $input) {\n    id\n    publicationId\n    status\n    createdAt\n  }\n}\n\nmutation UpdateCopy($id: Int!, $input: UpdateCopyInput!) {\n  updateCopy(id: $id, input: $input) {\n    id\n    publicationId\n    status\n    updatedAt\n  }\n}\n\nmutation RemoveCopy($id: Int!) {\n  removeCopy(id: $id)\n}": typeof types.CreateCopyDocument,
    "mutation CreateLoan($input: CreateLoanInput!) {\n  createLoan(input: $input) {\n    id\n    loanDateTime\n    expectedReturnDate\n    userId\n    copyId\n  }\n}": typeof types.CreateLoanDocument,
    "mutation CreateOperator($input: CreateOperatorInput!) {\n  createOperator(input: $input) {\n    id\n    email\n    username\n    fullName\n    createdAt\n  }\n}\n\nmutation UpdateOperator($id: Int!, $input: UpdateOperatorInput!) {\n  updateOperator(id: $id, input: $input) {\n    id\n    email\n    username\n    fullName\n    updatedAt\n  }\n}\n\nmutation RemoveOperator($id: Int!) {\n  removeOperator(id: $id)\n}": typeof types.CreateOperatorDocument,
    "mutation CreatePublicationType($input: CreatePublicationTypeInput!) {\n  createPublicationType(input: $input) {\n    id\n    description\n  }\n}": typeof types.CreatePublicationTypeDocument,
    "mutation CreateReturn($input: CreateReturnInput!) {\n  createReturn(input: $input) {\n    id\n    returnDate\n    loanId\n  }\n}": typeof types.CreateReturnDocument,
    "mutation CreateUser($input: CreateUserInput!) {\n  createUser(input: $input) {\n    id\n    fullName\n    email\n  }\n}\n\nmutation SetUserActive($id: Int!, $active: Boolean!) {\n  setUserActive(id: $id, active: $active) {\n    id\n    active\n  }\n}\n\nmutation RemoveUser($id: Int!) {\n  removeUser(id: $id)\n}\n\nmutation UpdateUser($id: Int!, $input: UpdateUserInput!) {\n  updateUser(id: $id, input: $input) {\n    id\n  }\n}": typeof types.CreateUserDocument,
    "query Publications($pagination: PaginationInput, $filter: PublicationFilterInput) {\n  publications(pagination: $pagination, filter: $filter) {\n    items {\n      ...PublicationFields\n    }\n    total\n    page\n    totalPages\n  }\n}\n\nquery Publication($id: Int!) {\n  publication(id: $id) {\n    ...PublicationFields\n  }\n}": typeof types.PublicationsDocument,
    "query Copies($filter: CopyFilterInput) {\n  copies(filter: $filter) {\n    id\n    code\n    status\n    publicationId\n    createdAt\n    updatedAt\n  }\n}": typeof types.CopiesDocument,
    "query Loans($pagination: PaginationInput, $filter: LoanFilterInput) {\n  loans(pagination: $pagination, filter: $filter) {\n    items {\n      ...LoanFields\n    }\n    total\n    page\n    totalPages\n  }\n}\n\nquery Loan($id: Int!) {\n  loan(id: $id) {\n    ...LoanFields\n  }\n}\n\nquery MyLoans {\n  myLoans {\n    id\n    loanDateTime\n    expectedReturnDate\n    returnDate\n    isOverdue\n    copy {\n      id\n      publication {\n        id\n        title\n      }\n    }\n  }\n}\n\nquery OverdueLoans {\n  overdueLoans {\n    id\n    isOverdue\n  }\n}": typeof types.LoansDocument,
    "query Operators {\n  operators {\n    id\n    email\n    username\n    fullName\n    createdAt\n    updatedAt\n  }\n}\n\nquery Operator($id: Int!) {\n  operator(id: $id) {\n    id\n    email\n    username\n    fullName\n    createdAt\n    updatedAt\n  }\n}": typeof types.OperatorsDocument,
    "query PublicationTypes {\n  publicationTypes {\n    id\n    description\n  }\n}": typeof types.PublicationTypesDocument,
    "query LibraryStats {\n  libraryStats {\n    publications\n    copies\n    availableCopies\n    activeReaders\n  }\n}": typeof types.LibraryStatsDocument,
    "query Me {\n  me {\n    id\n    fullName\n    email\n    cpf\n    matricula\n    username\n    role\n    phone\n    createdAt\n  }\n}\n\nquery UsersPage($filter: UserFilterInput, $pagination: PaginationInput) {\n  users(filter: $filter, pagination: $pagination) {\n    items {\n      id\n      cpf\n      matricula\n      fullName\n      username\n      email\n      role\n      active\n      createdAt\n    }\n    total\n    page\n    totalPages\n  }\n}\n\nquery User($id: Int!) {\n  user(id: $id) {\n    id\n    cpf\n    matricula\n    fullName\n    username\n    email\n    role\n    active\n    phone\n  }\n}": typeof types.MeDocument,
    "\n  mutation PrepareCoverUpload($publicationId: Int!, $contentType: String!) {\n    prepareCoverUpload(publicationId: $publicationId, contentType: $contentType) {\n      uploadUrl\n      key\n      publicUrl\n    }\n  }\n": typeof types.PrepareCoverUploadDocument,
    "\n  mutation SetPublicationCover($publicationId: Int!, $key: String!) {\n    setPublicationCover(publicationId: $publicationId, key: $key) {\n      id\n      coverUrl\n    }\n  }\n": typeof types.SetPublicationCoverDocument,
};
const documents: Documents = {
    "\n  mutation CreatePublicationForm($input: CreatePublicationInput!) {\n    createPublication(input: $input) {\n      id\n      title\n      publicationYear\n    }\n  }\n": types.CreatePublicationFormDocument,
    "\n  mutation UpdatePublicationForm($id: Int!, $input: UpdatePublicationInput!) {\n    updatePublication(id: $id, input: $input) {\n      id\n      title\n      publicationYear\n    }\n  }\n": types.UpdatePublicationFormDocument,
    "\n  mutation CreatePublicationTypeInline($input: CreatePublicationTypeInput!) {\n    createPublicationType(input: $input) {\n      id\n      description\n    }\n  }\n": types.CreatePublicationTypeInlineDocument,
    "\n  query AuthorsForForm($name: String) {\n    authors(filter: { name: $name }) {\n      id\n      name\n    }\n  }\n": types.AuthorsForFormDocument,
    "\n  mutation CreateAuthorInline($input: CreateAuthorInput!) {\n    createAuthor(input: $input) {\n      id\n      name\n    }\n  }\n": types.CreateAuthorInlineDocument,
    "\n  mutation RemovePublicationCoverForm($publicationId: Int!) {\n    removePublicationCover(publicationId: $publicationId) {\n      id\n      coverUrl\n    }\n  }\n": types.RemovePublicationCoverFormDocument,
    "\n  query LoansWithCode($pagination: PaginationInput, $filter: LoanFilterInput) {\n    loans(pagination: $pagination, filter: $filter) {\n      items {\n        id\n        copyId\n        loanDateTime\n        expectedReturnDate\n        isOverdue\n        returnDate\n        user { id fullName }\n        copy { id code publicationId status }\n      }\n      total\n      page\n      totalPages\n    }\n  }\n": types.LoansWithCodeDocument,
    "\n  query OverdueLoansWithCode {\n    overdueLoans {\n      id\n      copyId\n      loanDateTime\n      expectedReturnDate\n      isOverdue\n      returnDate\n      user { id fullName }\n      copy { id code publicationId status }\n    }\n  }\n": types.OverdueLoansWithCodeDocument,
    "fragment LoanFields on LoanObject {\n  id\n  loanDateTime\n  expectedReturnDate\n  isOverdue\n  returnDate\n  operatorId\n  copyId\n  userId\n  user {\n    id\n    fullName\n    email\n  }\n  copy {\n    id\n    status\n    publicationId\n  }\n  operator {\n    id\n    fullName\n  }\n  createdAt\n  updatedAt\n}": types.LoanFieldsFragmentDoc,
    "fragment PublicationFields on PublicationObject {\n  id\n  title\n  publicationYear\n  isbn\n  publisher\n  edition\n  coverUrl\n  publicationTypeId\n  publicationType {\n    id\n    description\n  }\n  authors {\n    id\n    name\n  }\n  totalCopies\n  availableCopies\n  createdAt\n  updatedAt\n}": types.PublicationFieldsFragmentDoc,
    "mutation Login($input: LoginInput!) {\n  login(input: $input) {\n    accessToken\n    refreshToken\n    entityType\n    role\n  }\n}\n\nmutation RefreshToken($token: String!) {\n  refreshToken(token: $token) {\n    accessToken\n    refreshToken\n    entityType\n    role\n  }\n}": types.LoginDocument,
    "mutation CreatePublication($input: CreatePublicationInput!) {\n  createPublication(input: $input) {\n    id\n    title\n    publicationYear\n  }\n}\n\nmutation UpdatePublication($id: Int!, $input: UpdatePublicationInput!) {\n  updatePublication(id: $id, input: $input) {\n    id\n    title\n    publicationYear\n  }\n}\n\nmutation RemovePublication($id: Int!) {\n  removePublication(id: $id)\n}": types.CreatePublicationDocument,
    "mutation CreateCopy($input: CreateCopyInput!) {\n  createCopy(input: $input) {\n    id\n    publicationId\n    status\n    createdAt\n  }\n}\n\nmutation UpdateCopy($id: Int!, $input: UpdateCopyInput!) {\n  updateCopy(id: $id, input: $input) {\n    id\n    publicationId\n    status\n    updatedAt\n  }\n}\n\nmutation RemoveCopy($id: Int!) {\n  removeCopy(id: $id)\n}": types.CreateCopyDocument,
    "mutation CreateLoan($input: CreateLoanInput!) {\n  createLoan(input: $input) {\n    id\n    loanDateTime\n    expectedReturnDate\n    userId\n    copyId\n  }\n}": types.CreateLoanDocument,
    "mutation CreateOperator($input: CreateOperatorInput!) {\n  createOperator(input: $input) {\n    id\n    email\n    username\n    fullName\n    createdAt\n  }\n}\n\nmutation UpdateOperator($id: Int!, $input: UpdateOperatorInput!) {\n  updateOperator(id: $id, input: $input) {\n    id\n    email\n    username\n    fullName\n    updatedAt\n  }\n}\n\nmutation RemoveOperator($id: Int!) {\n  removeOperator(id: $id)\n}": types.CreateOperatorDocument,
    "mutation CreatePublicationType($input: CreatePublicationTypeInput!) {\n  createPublicationType(input: $input) {\n    id\n    description\n  }\n}": types.CreatePublicationTypeDocument,
    "mutation CreateReturn($input: CreateReturnInput!) {\n  createReturn(input: $input) {\n    id\n    returnDate\n    loanId\n  }\n}": types.CreateReturnDocument,
    "mutation CreateUser($input: CreateUserInput!) {\n  createUser(input: $input) {\n    id\n    fullName\n    email\n  }\n}\n\nmutation SetUserActive($id: Int!, $active: Boolean!) {\n  setUserActive(id: $id, active: $active) {\n    id\n    active\n  }\n}\n\nmutation RemoveUser($id: Int!) {\n  removeUser(id: $id)\n}\n\nmutation UpdateUser($id: Int!, $input: UpdateUserInput!) {\n  updateUser(id: $id, input: $input) {\n    id\n  }\n}": types.CreateUserDocument,
    "query Publications($pagination: PaginationInput, $filter: PublicationFilterInput) {\n  publications(pagination: $pagination, filter: $filter) {\n    items {\n      ...PublicationFields\n    }\n    total\n    page\n    totalPages\n  }\n}\n\nquery Publication($id: Int!) {\n  publication(id: $id) {\n    ...PublicationFields\n  }\n}": types.PublicationsDocument,
    "query Copies($filter: CopyFilterInput) {\n  copies(filter: $filter) {\n    id\n    code\n    status\n    publicationId\n    createdAt\n    updatedAt\n  }\n}": types.CopiesDocument,
    "query Loans($pagination: PaginationInput, $filter: LoanFilterInput) {\n  loans(pagination: $pagination, filter: $filter) {\n    items {\n      ...LoanFields\n    }\n    total\n    page\n    totalPages\n  }\n}\n\nquery Loan($id: Int!) {\n  loan(id: $id) {\n    ...LoanFields\n  }\n}\n\nquery MyLoans {\n  myLoans {\n    id\n    loanDateTime\n    expectedReturnDate\n    returnDate\n    isOverdue\n    copy {\n      id\n      publication {\n        id\n        title\n      }\n    }\n  }\n}\n\nquery OverdueLoans {\n  overdueLoans {\n    id\n    isOverdue\n  }\n}": types.LoansDocument,
    "query Operators {\n  operators {\n    id\n    email\n    username\n    fullName\n    createdAt\n    updatedAt\n  }\n}\n\nquery Operator($id: Int!) {\n  operator(id: $id) {\n    id\n    email\n    username\n    fullName\n    createdAt\n    updatedAt\n  }\n}": types.OperatorsDocument,
    "query PublicationTypes {\n  publicationTypes {\n    id\n    description\n  }\n}": types.PublicationTypesDocument,
    "query LibraryStats {\n  libraryStats {\n    publications\n    copies\n    availableCopies\n    activeReaders\n  }\n}": types.LibraryStatsDocument,
    "query Me {\n  me {\n    id\n    fullName\n    email\n    cpf\n    matricula\n    username\n    role\n    phone\n    createdAt\n  }\n}\n\nquery UsersPage($filter: UserFilterInput, $pagination: PaginationInput) {\n  users(filter: $filter, pagination: $pagination) {\n    items {\n      id\n      cpf\n      matricula\n      fullName\n      username\n      email\n      role\n      active\n      createdAt\n    }\n    total\n    page\n    totalPages\n  }\n}\n\nquery User($id: Int!) {\n  user(id: $id) {\n    id\n    cpf\n    matricula\n    fullName\n    username\n    email\n    role\n    active\n    phone\n  }\n}": types.MeDocument,
    "\n  mutation PrepareCoverUpload($publicationId: Int!, $contentType: String!) {\n    prepareCoverUpload(publicationId: $publicationId, contentType: $contentType) {\n      uploadUrl\n      key\n      publicUrl\n    }\n  }\n": types.PrepareCoverUploadDocument,
    "\n  mutation SetPublicationCover($publicationId: Int!, $key: String!) {\n    setPublicationCover(publicationId: $publicationId, key: $key) {\n      id\n      coverUrl\n    }\n  }\n": types.SetPublicationCoverDocument,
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
export function graphql(source: "\n  mutation CreatePublicationForm($input: CreatePublicationInput!) {\n    createPublication(input: $input) {\n      id\n      title\n      publicationYear\n    }\n  }\n"): (typeof documents)["\n  mutation CreatePublicationForm($input: CreatePublicationInput!) {\n    createPublication(input: $input) {\n      id\n      title\n      publicationYear\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdatePublicationForm($id: Int!, $input: UpdatePublicationInput!) {\n    updatePublication(id: $id, input: $input) {\n      id\n      title\n      publicationYear\n    }\n  }\n"): (typeof documents)["\n  mutation UpdatePublicationForm($id: Int!, $input: UpdatePublicationInput!) {\n    updatePublication(id: $id, input: $input) {\n      id\n      title\n      publicationYear\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreatePublicationTypeInline($input: CreatePublicationTypeInput!) {\n    createPublicationType(input: $input) {\n      id\n      description\n    }\n  }\n"): (typeof documents)["\n  mutation CreatePublicationTypeInline($input: CreatePublicationTypeInput!) {\n    createPublicationType(input: $input) {\n      id\n      description\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query AuthorsForForm($name: String) {\n    authors(filter: { name: $name }) {\n      id\n      name\n    }\n  }\n"): (typeof documents)["\n  query AuthorsForForm($name: String) {\n    authors(filter: { name: $name }) {\n      id\n      name\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateAuthorInline($input: CreateAuthorInput!) {\n    createAuthor(input: $input) {\n      id\n      name\n    }\n  }\n"): (typeof documents)["\n  mutation CreateAuthorInline($input: CreateAuthorInput!) {\n    createAuthor(input: $input) {\n      id\n      name\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RemovePublicationCoverForm($publicationId: Int!) {\n    removePublicationCover(publicationId: $publicationId) {\n      id\n      coverUrl\n    }\n  }\n"): (typeof documents)["\n  mutation RemovePublicationCoverForm($publicationId: Int!) {\n    removePublicationCover(publicationId: $publicationId) {\n      id\n      coverUrl\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query LoansWithCode($pagination: PaginationInput, $filter: LoanFilterInput) {\n    loans(pagination: $pagination, filter: $filter) {\n      items {\n        id\n        copyId\n        loanDateTime\n        expectedReturnDate\n        isOverdue\n        returnDate\n        user { id fullName }\n        copy { id code publicationId status }\n      }\n      total\n      page\n      totalPages\n    }\n  }\n"): (typeof documents)["\n  query LoansWithCode($pagination: PaginationInput, $filter: LoanFilterInput) {\n    loans(pagination: $pagination, filter: $filter) {\n      items {\n        id\n        copyId\n        loanDateTime\n        expectedReturnDate\n        isOverdue\n        returnDate\n        user { id fullName }\n        copy { id code publicationId status }\n      }\n      total\n      page\n      totalPages\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query OverdueLoansWithCode {\n    overdueLoans {\n      id\n      copyId\n      loanDateTime\n      expectedReturnDate\n      isOverdue\n      returnDate\n      user { id fullName }\n      copy { id code publicationId status }\n    }\n  }\n"): (typeof documents)["\n  query OverdueLoansWithCode {\n    overdueLoans {\n      id\n      copyId\n      loanDateTime\n      expectedReturnDate\n      isOverdue\n      returnDate\n      user { id fullName }\n      copy { id code publicationId status }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "fragment LoanFields on LoanObject {\n  id\n  loanDateTime\n  expectedReturnDate\n  isOverdue\n  returnDate\n  operatorId\n  copyId\n  userId\n  user {\n    id\n    fullName\n    email\n  }\n  copy {\n    id\n    status\n    publicationId\n  }\n  operator {\n    id\n    fullName\n  }\n  createdAt\n  updatedAt\n}"): (typeof documents)["fragment LoanFields on LoanObject {\n  id\n  loanDateTime\n  expectedReturnDate\n  isOverdue\n  returnDate\n  operatorId\n  copyId\n  userId\n  user {\n    id\n    fullName\n    email\n  }\n  copy {\n    id\n    status\n    publicationId\n  }\n  operator {\n    id\n    fullName\n  }\n  createdAt\n  updatedAt\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "fragment PublicationFields on PublicationObject {\n  id\n  title\n  publicationYear\n  isbn\n  publisher\n  edition\n  coverUrl\n  publicationTypeId\n  publicationType {\n    id\n    description\n  }\n  authors {\n    id\n    name\n  }\n  totalCopies\n  availableCopies\n  createdAt\n  updatedAt\n}"): (typeof documents)["fragment PublicationFields on PublicationObject {\n  id\n  title\n  publicationYear\n  isbn\n  publisher\n  edition\n  coverUrl\n  publicationTypeId\n  publicationType {\n    id\n    description\n  }\n  authors {\n    id\n    name\n  }\n  totalCopies\n  availableCopies\n  createdAt\n  updatedAt\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation Login($input: LoginInput!) {\n  login(input: $input) {\n    accessToken\n    refreshToken\n    entityType\n    role\n  }\n}\n\nmutation RefreshToken($token: String!) {\n  refreshToken(token: $token) {\n    accessToken\n    refreshToken\n    entityType\n    role\n  }\n}"): (typeof documents)["mutation Login($input: LoginInput!) {\n  login(input: $input) {\n    accessToken\n    refreshToken\n    entityType\n    role\n  }\n}\n\nmutation RefreshToken($token: String!) {\n  refreshToken(token: $token) {\n    accessToken\n    refreshToken\n    entityType\n    role\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation CreatePublication($input: CreatePublicationInput!) {\n  createPublication(input: $input) {\n    id\n    title\n    publicationYear\n  }\n}\n\nmutation UpdatePublication($id: Int!, $input: UpdatePublicationInput!) {\n  updatePublication(id: $id, input: $input) {\n    id\n    title\n    publicationYear\n  }\n}\n\nmutation RemovePublication($id: Int!) {\n  removePublication(id: $id)\n}"): (typeof documents)["mutation CreatePublication($input: CreatePublicationInput!) {\n  createPublication(input: $input) {\n    id\n    title\n    publicationYear\n  }\n}\n\nmutation UpdatePublication($id: Int!, $input: UpdatePublicationInput!) {\n  updatePublication(id: $id, input: $input) {\n    id\n    title\n    publicationYear\n  }\n}\n\nmutation RemovePublication($id: Int!) {\n  removePublication(id: $id)\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation CreateCopy($input: CreateCopyInput!) {\n  createCopy(input: $input) {\n    id\n    publicationId\n    status\n    createdAt\n  }\n}\n\nmutation UpdateCopy($id: Int!, $input: UpdateCopyInput!) {\n  updateCopy(id: $id, input: $input) {\n    id\n    publicationId\n    status\n    updatedAt\n  }\n}\n\nmutation RemoveCopy($id: Int!) {\n  removeCopy(id: $id)\n}"): (typeof documents)["mutation CreateCopy($input: CreateCopyInput!) {\n  createCopy(input: $input) {\n    id\n    publicationId\n    status\n    createdAt\n  }\n}\n\nmutation UpdateCopy($id: Int!, $input: UpdateCopyInput!) {\n  updateCopy(id: $id, input: $input) {\n    id\n    publicationId\n    status\n    updatedAt\n  }\n}\n\nmutation RemoveCopy($id: Int!) {\n  removeCopy(id: $id)\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation CreateLoan($input: CreateLoanInput!) {\n  createLoan(input: $input) {\n    id\n    loanDateTime\n    expectedReturnDate\n    userId\n    copyId\n  }\n}"): (typeof documents)["mutation CreateLoan($input: CreateLoanInput!) {\n  createLoan(input: $input) {\n    id\n    loanDateTime\n    expectedReturnDate\n    userId\n    copyId\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation CreateOperator($input: CreateOperatorInput!) {\n  createOperator(input: $input) {\n    id\n    email\n    username\n    fullName\n    createdAt\n  }\n}\n\nmutation UpdateOperator($id: Int!, $input: UpdateOperatorInput!) {\n  updateOperator(id: $id, input: $input) {\n    id\n    email\n    username\n    fullName\n    updatedAt\n  }\n}\n\nmutation RemoveOperator($id: Int!) {\n  removeOperator(id: $id)\n}"): (typeof documents)["mutation CreateOperator($input: CreateOperatorInput!) {\n  createOperator(input: $input) {\n    id\n    email\n    username\n    fullName\n    createdAt\n  }\n}\n\nmutation UpdateOperator($id: Int!, $input: UpdateOperatorInput!) {\n  updateOperator(id: $id, input: $input) {\n    id\n    email\n    username\n    fullName\n    updatedAt\n  }\n}\n\nmutation RemoveOperator($id: Int!) {\n  removeOperator(id: $id)\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation CreatePublicationType($input: CreatePublicationTypeInput!) {\n  createPublicationType(input: $input) {\n    id\n    description\n  }\n}"): (typeof documents)["mutation CreatePublicationType($input: CreatePublicationTypeInput!) {\n  createPublicationType(input: $input) {\n    id\n    description\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation CreateReturn($input: CreateReturnInput!) {\n  createReturn(input: $input) {\n    id\n    returnDate\n    loanId\n  }\n}"): (typeof documents)["mutation CreateReturn($input: CreateReturnInput!) {\n  createReturn(input: $input) {\n    id\n    returnDate\n    loanId\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation CreateUser($input: CreateUserInput!) {\n  createUser(input: $input) {\n    id\n    fullName\n    email\n  }\n}\n\nmutation SetUserActive($id: Int!, $active: Boolean!) {\n  setUserActive(id: $id, active: $active) {\n    id\n    active\n  }\n}\n\nmutation RemoveUser($id: Int!) {\n  removeUser(id: $id)\n}\n\nmutation UpdateUser($id: Int!, $input: UpdateUserInput!) {\n  updateUser(id: $id, input: $input) {\n    id\n  }\n}"): (typeof documents)["mutation CreateUser($input: CreateUserInput!) {\n  createUser(input: $input) {\n    id\n    fullName\n    email\n  }\n}\n\nmutation SetUserActive($id: Int!, $active: Boolean!) {\n  setUserActive(id: $id, active: $active) {\n    id\n    active\n  }\n}\n\nmutation RemoveUser($id: Int!) {\n  removeUser(id: $id)\n}\n\nmutation UpdateUser($id: Int!, $input: UpdateUserInput!) {\n  updateUser(id: $id, input: $input) {\n    id\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query Publications($pagination: PaginationInput, $filter: PublicationFilterInput) {\n  publications(pagination: $pagination, filter: $filter) {\n    items {\n      ...PublicationFields\n    }\n    total\n    page\n    totalPages\n  }\n}\n\nquery Publication($id: Int!) {\n  publication(id: $id) {\n    ...PublicationFields\n  }\n}"): (typeof documents)["query Publications($pagination: PaginationInput, $filter: PublicationFilterInput) {\n  publications(pagination: $pagination, filter: $filter) {\n    items {\n      ...PublicationFields\n    }\n    total\n    page\n    totalPages\n  }\n}\n\nquery Publication($id: Int!) {\n  publication(id: $id) {\n    ...PublicationFields\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query Copies($filter: CopyFilterInput) {\n  copies(filter: $filter) {\n    id\n    code\n    status\n    publicationId\n    createdAt\n    updatedAt\n  }\n}"): (typeof documents)["query Copies($filter: CopyFilterInput) {\n  copies(filter: $filter) {\n    id\n    code\n    status\n    publicationId\n    createdAt\n    updatedAt\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query Loans($pagination: PaginationInput, $filter: LoanFilterInput) {\n  loans(pagination: $pagination, filter: $filter) {\n    items {\n      ...LoanFields\n    }\n    total\n    page\n    totalPages\n  }\n}\n\nquery Loan($id: Int!) {\n  loan(id: $id) {\n    ...LoanFields\n  }\n}\n\nquery MyLoans {\n  myLoans {\n    id\n    loanDateTime\n    expectedReturnDate\n    returnDate\n    isOverdue\n    copy {\n      id\n      publication {\n        id\n        title\n      }\n    }\n  }\n}\n\nquery OverdueLoans {\n  overdueLoans {\n    id\n    isOverdue\n  }\n}"): (typeof documents)["query Loans($pagination: PaginationInput, $filter: LoanFilterInput) {\n  loans(pagination: $pagination, filter: $filter) {\n    items {\n      ...LoanFields\n    }\n    total\n    page\n    totalPages\n  }\n}\n\nquery Loan($id: Int!) {\n  loan(id: $id) {\n    ...LoanFields\n  }\n}\n\nquery MyLoans {\n  myLoans {\n    id\n    loanDateTime\n    expectedReturnDate\n    returnDate\n    isOverdue\n    copy {\n      id\n      publication {\n        id\n        title\n      }\n    }\n  }\n}\n\nquery OverdueLoans {\n  overdueLoans {\n    id\n    isOverdue\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query Operators {\n  operators {\n    id\n    email\n    username\n    fullName\n    createdAt\n    updatedAt\n  }\n}\n\nquery Operator($id: Int!) {\n  operator(id: $id) {\n    id\n    email\n    username\n    fullName\n    createdAt\n    updatedAt\n  }\n}"): (typeof documents)["query Operators {\n  operators {\n    id\n    email\n    username\n    fullName\n    createdAt\n    updatedAt\n  }\n}\n\nquery Operator($id: Int!) {\n  operator(id: $id) {\n    id\n    email\n    username\n    fullName\n    createdAt\n    updatedAt\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query PublicationTypes {\n  publicationTypes {\n    id\n    description\n  }\n}"): (typeof documents)["query PublicationTypes {\n  publicationTypes {\n    id\n    description\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query LibraryStats {\n  libraryStats {\n    publications\n    copies\n    availableCopies\n    activeReaders\n  }\n}"): (typeof documents)["query LibraryStats {\n  libraryStats {\n    publications\n    copies\n    availableCopies\n    activeReaders\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query Me {\n  me {\n    id\n    fullName\n    email\n    cpf\n    matricula\n    username\n    role\n    phone\n    createdAt\n  }\n}\n\nquery UsersPage($filter: UserFilterInput, $pagination: PaginationInput) {\n  users(filter: $filter, pagination: $pagination) {\n    items {\n      id\n      cpf\n      matricula\n      fullName\n      username\n      email\n      role\n      active\n      createdAt\n    }\n    total\n    page\n    totalPages\n  }\n}\n\nquery User($id: Int!) {\n  user(id: $id) {\n    id\n    cpf\n    matricula\n    fullName\n    username\n    email\n    role\n    active\n    phone\n  }\n}"): (typeof documents)["query Me {\n  me {\n    id\n    fullName\n    email\n    cpf\n    matricula\n    username\n    role\n    phone\n    createdAt\n  }\n}\n\nquery UsersPage($filter: UserFilterInput, $pagination: PaginationInput) {\n  users(filter: $filter, pagination: $pagination) {\n    items {\n      id\n      cpf\n      matricula\n      fullName\n      username\n      email\n      role\n      active\n      createdAt\n    }\n    total\n    page\n    totalPages\n  }\n}\n\nquery User($id: Int!) {\n  user(id: $id) {\n    id\n    cpf\n    matricula\n    fullName\n    username\n    email\n    role\n    active\n    phone\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation PrepareCoverUpload($publicationId: Int!, $contentType: String!) {\n    prepareCoverUpload(publicationId: $publicationId, contentType: $contentType) {\n      uploadUrl\n      key\n      publicUrl\n    }\n  }\n"): (typeof documents)["\n  mutation PrepareCoverUpload($publicationId: Int!, $contentType: String!) {\n    prepareCoverUpload(publicationId: $publicationId, contentType: $contentType) {\n      uploadUrl\n      key\n      publicUrl\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetPublicationCover($publicationId: Int!, $key: String!) {\n    setPublicationCover(publicationId: $publicationId, key: $key) {\n      id\n      coverUrl\n    }\n  }\n"): (typeof documents)["\n  mutation SetPublicationCover($publicationId: Int!, $key: String!) {\n    setPublicationCover(publicationId: $publicationId, key: $key) {\n      id\n      coverUrl\n    }\n  }\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;