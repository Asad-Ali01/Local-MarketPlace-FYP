
import type { IGetAllCategoriesHome } from '../../types/home.types';
import { baseApi } from '@/api/baseApi';

export const homeApi = baseApi.injectEndpoints({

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
