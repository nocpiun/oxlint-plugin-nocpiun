declare function save(): Promise<void>;

export function run(): void {
  void save();
}

export const missing = void 0;
