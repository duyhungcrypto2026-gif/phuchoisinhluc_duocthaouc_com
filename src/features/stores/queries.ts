import { queryOptions } from "@tanstack/react-query";
import { queryKeys } from "../../../shared/queries";
import { api } from "../../shared/api";

export const storesQuery = queryOptions({ queryKey: queryKeys.stores, queryFn: api.stores });
