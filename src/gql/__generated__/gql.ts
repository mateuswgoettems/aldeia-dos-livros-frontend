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
    "\n  query CopiesByPublication($publicationId: Int) {\n    copies(publicationId: $publicationId) {\n      id\n      publicationId\n      status\n      createdAt\n      updatedAt\n    }\n  }\n": typeof types.CopiesByPublicationDocument,
    "\n  mutation CreateCopyForPublication($input: CreateCopyInput!) {\n    createCopy(input: $input) {\n      id\n      publicationId\n      status\n      createdAt\n    }\n  }\n": typeof types.CreateCopyForPublicationDocument,
    "\n  mutation UpdateCopyStatus($id: Int!, $input: UpdateCopyInput!) {\n    updateCopy(id: $id, input: $input) {\n      id\n      publicationId\n      status\n      updatedAt\n    }\n  }\n": typeof types.UpdateCopyStatusDocument,
    "\n  mutation RemoveCopyFromPublication($id: Int!) {\n    removeCopy(id: $id)\n  }\n": typeof types.RemoveCopyFromPublicationDocument,
    "\n  query PublicationForEdit($id: Int!) {\n    publication(id: $id) {\n      id\n      title\n      publicationYear\n      isbn\n      publisher\n      edition\n      publicationTypeId\n    }\n  }\n": typeof types.PublicationForEditDocument,
    "\n  mutation UpdatePublication($id: Int!, $input: UpdatePublicationInput!) {\n    updatePublication(id: $id, input: $input) {\n      id\n      title\n      publicationYear\n    }\n  }\n": typeof types.UpdatePublicationDocument,
    "\n  query Publication($id: Int!) {\n    publication(id: $id) {\n      id\n      title\n      publicationYear\n      isbn\n      publisher\n      edition\n      coverUrl\n      publicationTypeId\n      publicationType {\n        id\n        description\n      }\n      authors {\n        id\n        name\n      }\n      createdAt\n      updatedAt\n    }\n  }\n": typeof types.PublicationDocument,
    "\n  mutation RemovePublication($id: Int!) {\n    removePublication(id: $id)\n  }\n": typeof types.RemovePublicationDocument,
    "\n  query PublicationTypes {\n    publicationTypes {\n      id\n      description\n    }\n  }\n": typeof types.PublicationTypesDocument,
    "\n  mutation CreatePublication($input: CreatePublicationInput!) {\n    createPublication(input: $input) {\n      id\n      title\n      publicationYear\n    }\n  }\n": typeof types.CreatePublicationDocument,
    "\n  query Publications($pagination: PaginationInput, $filter: PublicationFilterInput) {\n    publications(pagination: $pagination, filter: $filter) {\n      items {\n        id\n        title\n        publicationYear\n        isbn\n        publisher\n        edition\n        coverUrl\n        publicationTypeId\n        publicationType {\n          id\n          description\n        }\n        authors {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n      total\n      page\n      totalPages\n    }\n  }\n": typeof types.PublicationsDocument,
    "\n  query Loan($id: Int!) {\n    loan(id: $id) {\n      id\n      copyId\n      userId\n      operatorId\n      loanDateTime\n      expectedReturnDate\n      isOverdue\n      createdAt\n      updatedAt\n      user {\n        id\n        fullName\n        email\n      }\n      copy {\n        id\n        publicationId\n        status\n      }\n    }\n  }\n": typeof types.LoanDocument,
    "\n  mutation NewLoan($input: CreateLoanInput!) {\n    createLoan(input: $input) {\n      id\n      copyId\n      userId\n      operatorId\n      loanDateTime\n      expectedReturnDate\n    }\n  }\n": typeof types.NewLoanDocument,
    "\n  mutation ReturnLoan($input: CreateReturnInput!) {\n    createReturn(input: $input) {\n      id\n      loanId\n      returnDate\n    }\n  }\n": typeof types.ReturnLoanDocument,
    "\n  query UsersForLoan {\n    users {\n      items {\n        id\n        fullName\n        email\n      }\n    }\n  }\n": typeof types.UsersForLoanDocument,
    "\n  query AvailableCopies {\n    copies(status: AVAILABLE) {\n      id\n      publicationId\n    }\n  }\n": typeof types.AvailableCopiesDocument,
    "\n  query LoansPage($pagination: PaginationInput, $filter: LoanFilterInput) {\n    loans(pagination: $pagination, filter: $filter) {\n      items {\n        id\n        copyId\n        userId\n        operatorId\n        loanDateTime\n        expectedReturnDate\n        isOverdue\n        createdAt\n        updatedAt\n        user {\n          id\n          fullName\n          email\n        }\n        copy {\n          id\n          publicationId\n          status\n        }\n      }\n      total\n      page\n      totalPages\n    }\n  }\n": typeof types.LoansPageDocument,
    "mutation Login($input: LoginInput!) {\n  login(input: $input) {\n    accessToken\n    refreshToken\n    entityType\n    role\n  }\n}\n\nmutation RefreshToken($token: String!) {\n  refreshToken(token: $token) {\n    accessToken\n    refreshToken\n    entityType\n    role\n  }\n}": typeof types.LoginDocument,
    "mutation CreatePublication($input: CreatePublicationInput!) {\n  createPublication(input: $input) {\n    id\n    title\n    publicationYear\n  }\n}\n\nmutation UpdatePublication($id: Int!, $input: UpdatePublicationInput!) {\n  updatePublication(id: $id, input: $input) {\n    id\n    title\n    publicationYear\n  }\n}\n\nmutation RemovePublication($id: Int!) {\n  removePublication(id: $id)\n}": typeof types.CreatePublicationDocument,
    "mutation CreateCopy($input: CreateCopyInput!) {\n  createCopy(input: $input) {\n    id\n    publicationId\n    status\n    createdAt\n  }\n}\n\nmutation UpdateCopy($id: Int!, $input: UpdateCopyInput!) {\n  updateCopy(id: $id, input: $input) {\n    id\n    publicationId\n    status\n    updatedAt\n  }\n}\n\nmutation RemoveCopy($id: Int!) {\n  removeCopy(id: $id)\n}": typeof types.CreateCopyDocument,
    "mutation CreateLoan($input: CreateLoanInput!) {\n  createLoan(input: $input) {\n    id\n    copyId\n    userId\n    operatorId\n    loanDateTime\n    expectedReturnDate\n  }\n}\n\nmutation CreateReturn($input: CreateReturnInput!) {\n  createReturn(input: $input) {\n    id\n    loanId\n    returnDate\n  }\n}": typeof types.CreateLoanDocument,
    "query Publications($pagination: PaginationInput, $filter: PublicationFilterInput) {\n  publications(pagination: $pagination, filter: $filter) {\n    items {\n      id\n      title\n      publicationYear\n      isbn\n      publisher\n      edition\n      coverUrl\n      publicationTypeId\n      publicationType {\n        id\n        description\n      }\n      authors {\n        id\n        name\n      }\n      createdAt\n      updatedAt\n    }\n    total\n    page\n    totalPages\n  }\n}\n\nquery Publication($id: Int!) {\n  publication(id: $id) {\n    id\n    title\n    publicationYear\n    isbn\n    publisher\n    edition\n    coverUrl\n    publicationTypeId\n    publicationType {\n      id\n      description\n    }\n    authors {\n      id\n      name\n    }\n    createdAt\n    updatedAt\n  }\n}": typeof types.PublicationsDocument,
    "query Copies($publicationId: Int, $status: CopyStatus) {\n  copies(publicationId: $publicationId, status: $status) {\n    id\n    publicationId\n    status\n    createdAt\n    updatedAt\n  }\n}": typeof types.CopiesDocument,
    "query Loans($pagination: PaginationInput, $filter: LoanFilterInput) {\n  loans(pagination: $pagination, filter: $filter) {\n    items {\n      id\n      copyId\n      userId\n      operatorId\n      loanDateTime\n      expectedReturnDate\n      isOverdue\n      createdAt\n      updatedAt\n      user {\n        id\n        fullName\n        email\n      }\n      copy {\n        id\n        publicationId\n        status\n      }\n    }\n    total\n    page\n    totalPages\n  }\n}\n\nquery Loan($id: Int!) {\n  loan(id: $id) {\n    id\n    copyId\n    userId\n    operatorId\n    loanDateTime\n    expectedReturnDate\n    isOverdue\n    createdAt\n    updatedAt\n    user {\n      id\n      fullName\n      email\n    }\n    copy {\n      id\n      publicationId\n      status\n    }\n  }\n}": typeof types.LoansDocument,
    "query PublicationTypes {\n  publicationTypes {\n    id\n    description\n  }\n}": typeof types.PublicationTypesDocument,
};
const documents: Documents = {
    "\n  query CopiesByPublication($publicationId: Int) {\n    copies(publicationId: $publicationId) {\n      id\n      publicationId\n      status\n      createdAt\n      updatedAt\n    }\n  }\n": types.CopiesByPublicationDocument,
    "\n  mutation CreateCopyForPublication($input: CreateCopyInput!) {\n    createCopy(input: $input) {\n      id\n      publicationId\n      status\n      createdAt\n    }\n  }\n": types.CreateCopyForPublicationDocument,
    "\n  mutation UpdateCopyStatus($id: Int!, $input: UpdateCopyInput!) {\n    updateCopy(id: $id, input: $input) {\n      id\n      publicationId\n      status\n      updatedAt\n    }\n  }\n": types.UpdateCopyStatusDocument,
    "\n  mutation RemoveCopyFromPublication($id: Int!) {\n    removeCopy(id: $id)\n  }\n": types.RemoveCopyFromPublicationDocument,
    "\n  query PublicationForEdit($id: Int!) {\n    publication(id: $id) {\n      id\n      title\n      publicationYear\n      isbn\n      publisher\n      edition\n      publicationTypeId\n    }\n  }\n": types.PublicationForEditDocument,
    "\n  mutation UpdatePublication($id: Int!, $input: UpdatePublicationInput!) {\n    updatePublication(id: $id, input: $input) {\n      id\n      title\n      publicationYear\n    }\n  }\n": types.UpdatePublicationDocument,
    "\n  query Publication($id: Int!) {\n    publication(id: $id) {\n      id\n      title\n      publicationYear\n      isbn\n      publisher\n      edition\n      coverUrl\n      publicationTypeId\n      publicationType {\n        id\n        description\n      }\n      authors {\n        id\n        name\n      }\n      createdAt\n      updatedAt\n    }\n  }\n": types.PublicationDocument,
    "\n  mutation RemovePublication($id: Int!) {\n    removePublication(id: $id)\n  }\n": types.RemovePublicationDocument,
    "\n  query PublicationTypes {\n    publicationTypes {\n      id\n      description\n    }\n  }\n": types.PublicationTypesDocument,
    "\n  mutation CreatePublication($input: CreatePublicationInput!) {\n    createPublication(input: $input) {\n      id\n      title\n      publicationYear\n    }\n  }\n": types.CreatePublicationDocument,
    "\n  query Publications($pagination: PaginationInput, $filter: PublicationFilterInput) {\n    publications(pagination: $pagination, filter: $filter) {\n      items {\n        id\n        title\n        publicationYear\n        isbn\n        publisher\n        edition\n        coverUrl\n        publicationTypeId\n        publicationType {\n          id\n          description\n        }\n        authors {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n      total\n      page\n      totalPages\n    }\n  }\n": types.PublicationsDocument,
    "\n  query Loan($id: Int!) {\n    loan(id: $id) {\n      id\n      copyId\n      userId\n      operatorId\n      loanDateTime\n      expectedReturnDate\n      isOverdue\n      createdAt\n      updatedAt\n      user {\n        id\n        fullName\n        email\n      }\n      copy {\n        id\n        publicationId\n        status\n      }\n    }\n  }\n": types.LoanDocument,
    "\n  mutation NewLoan($input: CreateLoanInput!) {\n    createLoan(input: $input) {\n      id\n      copyId\n      userId\n      operatorId\n      loanDateTime\n      expectedReturnDate\n    }\n  }\n": types.NewLoanDocument,
    "\n  mutation ReturnLoan($input: CreateReturnInput!) {\n    createReturn(input: $input) {\n      id\n      loanId\n      returnDate\n    }\n  }\n": types.ReturnLoanDocument,
    "\n  query UsersForLoan {\n    users {\n      items {\n        id\n        fullName\n        email\n      }\n    }\n  }\n": types.UsersForLoanDocument,
    "\n  query AvailableCopies {\n    copies(status: AVAILABLE) {\n      id\n      publicationId\n    }\n  }\n": types.AvailableCopiesDocument,
    "\n  query LoansPage($pagination: PaginationInput, $filter: LoanFilterInput) {\n    loans(pagination: $pagination, filter: $filter) {\n      items {\n        id\n        copyId\n        userId\n        operatorId\n        loanDateTime\n        expectedReturnDate\n        isOverdue\n        createdAt\n        updatedAt\n        user {\n          id\n          fullName\n          email\n        }\n        copy {\n          id\n          publicationId\n          status\n        }\n      }\n      total\n      page\n      totalPages\n    }\n  }\n": types.LoansPageDocument,
    "mutation Login($input: LoginInput!) {\n  login(input: $input) {\n    accessToken\n    refreshToken\n    entityType\n    role\n  }\n}\n\nmutation RefreshToken($token: String!) {\n  refreshToken(token: $token) {\n    accessToken\n    refreshToken\n    entityType\n    role\n  }\n}": types.LoginDocument,
    "mutation CreatePublication($input: CreatePublicationInput!) {\n  createPublication(input: $input) {\n    id\n    title\n    publicationYear\n  }\n}\n\nmutation UpdatePublication($id: Int!, $input: UpdatePublicationInput!) {\n  updatePublication(id: $id, input: $input) {\n    id\n    title\n    publicationYear\n  }\n}\n\nmutation RemovePublication($id: Int!) {\n  removePublication(id: $id)\n}": types.CreatePublicationDocument,
    "mutation CreateCopy($input: CreateCopyInput!) {\n  createCopy(input: $input) {\n    id\n    publicationId\n    status\n    createdAt\n  }\n}\n\nmutation UpdateCopy($id: Int!, $input: UpdateCopyInput!) {\n  updateCopy(id: $id, input: $input) {\n    id\n    publicationId\n    status\n    updatedAt\n  }\n}\n\nmutation RemoveCopy($id: Int!) {\n  removeCopy(id: $id)\n}": types.CreateCopyDocument,
    "mutation CreateLoan($input: CreateLoanInput!) {\n  createLoan(input: $input) {\n    id\n    copyId\n    userId\n    operatorId\n    loanDateTime\n    expectedReturnDate\n  }\n}\n\nmutation CreateReturn($input: CreateReturnInput!) {\n  createReturn(input: $input) {\n    id\n    loanId\n    returnDate\n  }\n}": types.CreateLoanDocument,
    "query Publications($pagination: PaginationInput, $filter: PublicationFilterInput) {\n  publications(pagination: $pagination, filter: $filter) {\n    items {\n      id\n      title\n      publicationYear\n      isbn\n      publisher\n      edition\n      coverUrl\n      publicationTypeId\n      publicationType {\n        id\n        description\n      }\n      authors {\n        id\n        name\n      }\n      createdAt\n      updatedAt\n    }\n    total\n    page\n    totalPages\n  }\n}\n\nquery Publication($id: Int!) {\n  publication(id: $id) {\n    id\n    title\n    publicationYear\n    isbn\n    publisher\n    edition\n    coverUrl\n    publicationTypeId\n    publicationType {\n      id\n      description\n    }\n    authors {\n      id\n      name\n    }\n    createdAt\n    updatedAt\n  }\n}": types.PublicationsDocument,
    "query Copies($publicationId: Int, $status: CopyStatus) {\n  copies(publicationId: $publicationId, status: $status) {\n    id\n    publicationId\n    status\n    createdAt\n    updatedAt\n  }\n}": types.CopiesDocument,
    "query Loans($pagination: PaginationInput, $filter: LoanFilterInput) {\n  loans(pagination: $pagination, filter: $filter) {\n    items {\n      id\n      copyId\n      userId\n      operatorId\n      loanDateTime\n      expectedReturnDate\n      isOverdue\n      createdAt\n      updatedAt\n      user {\n        id\n        fullName\n        email\n      }\n      copy {\n        id\n        publicationId\n        status\n      }\n    }\n    total\n    page\n    totalPages\n  }\n}\n\nquery Loan($id: Int!) {\n  loan(id: $id) {\n    id\n    copyId\n    userId\n    operatorId\n    loanDateTime\n    expectedReturnDate\n    isOverdue\n    createdAt\n    updatedAt\n    user {\n      id\n      fullName\n      email\n    }\n    copy {\n      id\n      publicationId\n      status\n    }\n  }\n}": types.LoansDocument,
    "query PublicationTypes {\n  publicationTypes {\n    id\n    description\n  }\n}": types.PublicationTypesDocument,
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
export function graphql(source: "\n  query CopiesByPublication($publicationId: Int) {\n    copies(publicationId: $publicationId) {\n      id\n      publicationId\n      status\n      createdAt\n      updatedAt\n    }\n  }\n"): (typeof documents)["\n  query CopiesByPublication($publicationId: Int) {\n    copies(publicationId: $publicationId) {\n      id\n      publicationId\n      status\n      createdAt\n      updatedAt\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateCopyForPublication($input: CreateCopyInput!) {\n    createCopy(input: $input) {\n      id\n      publicationId\n      status\n      createdAt\n    }\n  }\n"): (typeof documents)["\n  mutation CreateCopyForPublication($input: CreateCopyInput!) {\n    createCopy(input: $input) {\n      id\n      publicationId\n      status\n      createdAt\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateCopyStatus($id: Int!, $input: UpdateCopyInput!) {\n    updateCopy(id: $id, input: $input) {\n      id\n      publicationId\n      status\n      updatedAt\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateCopyStatus($id: Int!, $input: UpdateCopyInput!) {\n    updateCopy(id: $id, input: $input) {\n      id\n      publicationId\n      status\n      updatedAt\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RemoveCopyFromPublication($id: Int!) {\n    removeCopy(id: $id)\n  }\n"): (typeof documents)["\n  mutation RemoveCopyFromPublication($id: Int!) {\n    removeCopy(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query PublicationForEdit($id: Int!) {\n    publication(id: $id) {\n      id\n      title\n      publicationYear\n      isbn\n      publisher\n      edition\n      publicationTypeId\n    }\n  }\n"): (typeof documents)["\n  query PublicationForEdit($id: Int!) {\n    publication(id: $id) {\n      id\n      title\n      publicationYear\n      isbn\n      publisher\n      edition\n      publicationTypeId\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdatePublication($id: Int!, $input: UpdatePublicationInput!) {\n    updatePublication(id: $id, input: $input) {\n      id\n      title\n      publicationYear\n    }\n  }\n"): (typeof documents)["\n  mutation UpdatePublication($id: Int!, $input: UpdatePublicationInput!) {\n    updatePublication(id: $id, input: $input) {\n      id\n      title\n      publicationYear\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Publication($id: Int!) {\n    publication(id: $id) {\n      id\n      title\n      publicationYear\n      isbn\n      publisher\n      edition\n      coverUrl\n      publicationTypeId\n      publicationType {\n        id\n        description\n      }\n      authors {\n        id\n        name\n      }\n      createdAt\n      updatedAt\n    }\n  }\n"): (typeof documents)["\n  query Publication($id: Int!) {\n    publication(id: $id) {\n      id\n      title\n      publicationYear\n      isbn\n      publisher\n      edition\n      coverUrl\n      publicationTypeId\n      publicationType {\n        id\n        description\n      }\n      authors {\n        id\n        name\n      }\n      createdAt\n      updatedAt\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RemovePublication($id: Int!) {\n    removePublication(id: $id)\n  }\n"): (typeof documents)["\n  mutation RemovePublication($id: Int!) {\n    removePublication(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query PublicationTypes {\n    publicationTypes {\n      id\n      description\n    }\n  }\n"): (typeof documents)["\n  query PublicationTypes {\n    publicationTypes {\n      id\n      description\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreatePublication($input: CreatePublicationInput!) {\n    createPublication(input: $input) {\n      id\n      title\n      publicationYear\n    }\n  }\n"): (typeof documents)["\n  mutation CreatePublication($input: CreatePublicationInput!) {\n    createPublication(input: $input) {\n      id\n      title\n      publicationYear\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Publications($pagination: PaginationInput, $filter: PublicationFilterInput) {\n    publications(pagination: $pagination, filter: $filter) {\n      items {\n        id\n        title\n        publicationYear\n        isbn\n        publisher\n        edition\n        coverUrl\n        publicationTypeId\n        publicationType {\n          id\n          description\n        }\n        authors {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n      total\n      page\n      totalPages\n    }\n  }\n"): (typeof documents)["\n  query Publications($pagination: PaginationInput, $filter: PublicationFilterInput) {\n    publications(pagination: $pagination, filter: $filter) {\n      items {\n        id\n        title\n        publicationYear\n        isbn\n        publisher\n        edition\n        coverUrl\n        publicationTypeId\n        publicationType {\n          id\n          description\n        }\n        authors {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n      total\n      page\n      totalPages\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Loan($id: Int!) {\n    loan(id: $id) {\n      id\n      copyId\n      userId\n      operatorId\n      loanDateTime\n      expectedReturnDate\n      isOverdue\n      createdAt\n      updatedAt\n      user {\n        id\n        fullName\n        email\n      }\n      copy {\n        id\n        publicationId\n        status\n      }\n    }\n  }\n"): (typeof documents)["\n  query Loan($id: Int!) {\n    loan(id: $id) {\n      id\n      copyId\n      userId\n      operatorId\n      loanDateTime\n      expectedReturnDate\n      isOverdue\n      createdAt\n      updatedAt\n      user {\n        id\n        fullName\n        email\n      }\n      copy {\n        id\n        publicationId\n        status\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation NewLoan($input: CreateLoanInput!) {\n    createLoan(input: $input) {\n      id\n      copyId\n      userId\n      operatorId\n      loanDateTime\n      expectedReturnDate\n    }\n  }\n"): (typeof documents)["\n  mutation NewLoan($input: CreateLoanInput!) {\n    createLoan(input: $input) {\n      id\n      copyId\n      userId\n      operatorId\n      loanDateTime\n      expectedReturnDate\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ReturnLoan($input: CreateReturnInput!) {\n    createReturn(input: $input) {\n      id\n      loanId\n      returnDate\n    }\n  }\n"): (typeof documents)["\n  mutation ReturnLoan($input: CreateReturnInput!) {\n    createReturn(input: $input) {\n      id\n      loanId\n      returnDate\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query UsersForLoan {\n    users {\n      items {\n        id\n        fullName\n        email\n      }\n    }\n  }\n"): (typeof documents)["\n  query UsersForLoan {\n    users {\n      items {\n        id\n        fullName\n        email\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query AvailableCopies {\n    copies(status: AVAILABLE) {\n      id\n      publicationId\n    }\n  }\n"): (typeof documents)["\n  query AvailableCopies {\n    copies(status: AVAILABLE) {\n      id\n      publicationId\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query LoansPage($pagination: PaginationInput, $filter: LoanFilterInput) {\n    loans(pagination: $pagination, filter: $filter) {\n      items {\n        id\n        copyId\n        userId\n        operatorId\n        loanDateTime\n        expectedReturnDate\n        isOverdue\n        createdAt\n        updatedAt\n        user {\n          id\n          fullName\n          email\n        }\n        copy {\n          id\n          publicationId\n          status\n        }\n      }\n      total\n      page\n      totalPages\n    }\n  }\n"): (typeof documents)["\n  query LoansPage($pagination: PaginationInput, $filter: LoanFilterInput) {\n    loans(pagination: $pagination, filter: $filter) {\n      items {\n        id\n        copyId\n        userId\n        operatorId\n        loanDateTime\n        expectedReturnDate\n        isOverdue\n        createdAt\n        updatedAt\n        user {\n          id\n          fullName\n          email\n        }\n        copy {\n          id\n          publicationId\n          status\n        }\n      }\n      total\n      page\n      totalPages\n    }\n  }\n"];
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
export function graphql(source: "mutation CreateLoan($input: CreateLoanInput!) {\n  createLoan(input: $input) {\n    id\n    copyId\n    userId\n    operatorId\n    loanDateTime\n    expectedReturnDate\n  }\n}\n\nmutation CreateReturn($input: CreateReturnInput!) {\n  createReturn(input: $input) {\n    id\n    loanId\n    returnDate\n  }\n}"): (typeof documents)["mutation CreateLoan($input: CreateLoanInput!) {\n  createLoan(input: $input) {\n    id\n    copyId\n    userId\n    operatorId\n    loanDateTime\n    expectedReturnDate\n  }\n}\n\nmutation CreateReturn($input: CreateReturnInput!) {\n  createReturn(input: $input) {\n    id\n    loanId\n    returnDate\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query Publications($pagination: PaginationInput, $filter: PublicationFilterInput) {\n  publications(pagination: $pagination, filter: $filter) {\n    items {\n      id\n      title\n      publicationYear\n      isbn\n      publisher\n      edition\n      coverUrl\n      publicationTypeId\n      publicationType {\n        id\n        description\n      }\n      authors {\n        id\n        name\n      }\n      createdAt\n      updatedAt\n    }\n    total\n    page\n    totalPages\n  }\n}\n\nquery Publication($id: Int!) {\n  publication(id: $id) {\n    id\n    title\n    publicationYear\n    isbn\n    publisher\n    edition\n    coverUrl\n    publicationTypeId\n    publicationType {\n      id\n      description\n    }\n    authors {\n      id\n      name\n    }\n    createdAt\n    updatedAt\n  }\n}"): (typeof documents)["query Publications($pagination: PaginationInput, $filter: PublicationFilterInput) {\n  publications(pagination: $pagination, filter: $filter) {\n    items {\n      id\n      title\n      publicationYear\n      isbn\n      publisher\n      edition\n      coverUrl\n      publicationTypeId\n      publicationType {\n        id\n        description\n      }\n      authors {\n        id\n        name\n      }\n      createdAt\n      updatedAt\n    }\n    total\n    page\n    totalPages\n  }\n}\n\nquery Publication($id: Int!) {\n  publication(id: $id) {\n    id\n    title\n    publicationYear\n    isbn\n    publisher\n    edition\n    coverUrl\n    publicationTypeId\n    publicationType {\n      id\n      description\n    }\n    authors {\n      id\n      name\n    }\n    createdAt\n    updatedAt\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query Copies($publicationId: Int, $status: CopyStatus) {\n  copies(publicationId: $publicationId, status: $status) {\n    id\n    publicationId\n    status\n    createdAt\n    updatedAt\n  }\n}"): (typeof documents)["query Copies($publicationId: Int, $status: CopyStatus) {\n  copies(publicationId: $publicationId, status: $status) {\n    id\n    publicationId\n    status\n    createdAt\n    updatedAt\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query Loans($pagination: PaginationInput, $filter: LoanFilterInput) {\n  loans(pagination: $pagination, filter: $filter) {\n    items {\n      id\n      copyId\n      userId\n      operatorId\n      loanDateTime\n      expectedReturnDate\n      isOverdue\n      createdAt\n      updatedAt\n      user {\n        id\n        fullName\n        email\n      }\n      copy {\n        id\n        publicationId\n        status\n      }\n    }\n    total\n    page\n    totalPages\n  }\n}\n\nquery Loan($id: Int!) {\n  loan(id: $id) {\n    id\n    copyId\n    userId\n    operatorId\n    loanDateTime\n    expectedReturnDate\n    isOverdue\n    createdAt\n    updatedAt\n    user {\n      id\n      fullName\n      email\n    }\n    copy {\n      id\n      publicationId\n      status\n    }\n  }\n}"): (typeof documents)["query Loans($pagination: PaginationInput, $filter: LoanFilterInput) {\n  loans(pagination: $pagination, filter: $filter) {\n    items {\n      id\n      copyId\n      userId\n      operatorId\n      loanDateTime\n      expectedReturnDate\n      isOverdue\n      createdAt\n      updatedAt\n      user {\n        id\n        fullName\n        email\n      }\n      copy {\n        id\n        publicationId\n        status\n      }\n    }\n    total\n    page\n    totalPages\n  }\n}\n\nquery Loan($id: Int!) {\n  loan(id: $id) {\n    id\n    copyId\n    userId\n    operatorId\n    loanDateTime\n    expectedReturnDate\n    isOverdue\n    createdAt\n    updatedAt\n    user {\n      id\n      fullName\n      email\n    }\n    copy {\n      id\n      publicationId\n      status\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query PublicationTypes {\n  publicationTypes {\n    id\n    description\n  }\n}"): (typeof documents)["query PublicationTypes {\n  publicationTypes {\n    id\n    description\n  }\n}"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;