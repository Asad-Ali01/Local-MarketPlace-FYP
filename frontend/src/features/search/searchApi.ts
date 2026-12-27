import { baseApi } from "@/api/baseApi";

import type { IGetSearchGigs } from "@/types/searchApi.types";


export  const searchApi = baseApi.injectEndpoints({

    endpoints:(builder) => ({
        searchServices:builder.query({
            query:(q) => ({
                url:`/search?q=${q}`,
                method:"GET"
            })
        }),
        getSearchGigsWithCursor:builder.query<IGetSearchGigs,{limit:number;cursor?:{createdAt:string;_id:string;}}>({
            query:({limit,cursor}) => ({
                url:`/search/getGigs?limit=${limit}&cursor=${
                    cursor ? encodeURIComponent(JSON.stringify(cursor)) : ""
                }`
            })
        })
    })
})

export const {useSearchServicesQuery,useGetSearchGigsWithCursorQuery} = searchApi