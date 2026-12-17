import { baseQueryWithReauth } from '@/api/baseQuery';
import { createApi } from '@reduxjs/toolkit/query/react';
import type { IGetAllCategoriesHome } from '../../types/home.types';
import { baseApi } from '@/api/baseApi';

export const homeApi = baseApi.injectEndpoints({
  // reducerPath: 'homeapi',
  // baseQuery: baseQueryWithReauth,
  endpoints: (builder) => ({
    getAllCategoriesForHomePage: builder.query<IGetAllCategoriesHome, void>({
      query: () => ({
        url: '/users/categories',
        method: 'GET',
      }),
    }),
  }),
});

export const { useGetAllCategoriesForHomePageQuery } = homeApi;
