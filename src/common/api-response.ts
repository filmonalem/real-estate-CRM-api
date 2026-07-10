export class ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  errors?: { field: string; message: string }[];

  static success<T>(data: T, message = 'Operation successful'): ApiResponse<T> {
    return { success: true, message, data };
  }

  static error(message: string, errors?: { field: string; message: string }[]): ApiResponse<null> {
    return { success: false, message, errors };
  }
}
