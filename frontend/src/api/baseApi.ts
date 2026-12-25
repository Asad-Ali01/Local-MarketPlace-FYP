
import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./baseQuery";


export const baseApi = createApi({
  reducerPath: "api",

  baseQuery: baseQueryWithReauth,

  tagTypes: [
   'Users', 'Category', 'SubCategory','gigs','Job', 'Proposals','Order','WorkSubmission','Review','Contact'
  ],

  endpoints: () => ({}),
});
