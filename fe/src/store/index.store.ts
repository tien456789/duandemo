import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { IStoreState } from './interface/store.interface'
import { StoreSlice } from './slices/store.slice'
import { IExampleState } from './interface/example.interface'
import { ExampleSlice } from './slices/example.slice'
import { IAuthState } from './interface/auth.interface'
import { AuthSlice } from './slices/auth.slice'
import { ISystemState } from './interface/system.interface'
import { SystemSlice } from './slices/system.slice'

export const useStore = create<IStoreState & IExampleState & IAuthState & ISystemState>()(
  persist(
    (...args) => ({
      ...ExampleSlice(...args),
      ...StoreSlice(...args),
      ...AuthSlice(...args),
      ...SystemSlice(...args),
    }),
    {
      name: 'store',
    }
  )
)
