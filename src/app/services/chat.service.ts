import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  Chat,
  CreateChatResponse,
  Message,
  PaginatedResponse,
  SendMessageResponse,
} from '../types/chat.types';

export interface ChatError {
  message: string;
  status: number;
}

@Injectable({
  providedIn: 'root',
})
export class ChatService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = environment.apiBaseUrl;

  getChats(): Observable<Chat[]> {
    return this.http.get<PaginatedResponse<Chat>>(`${this.apiBaseUrl}/chats`).pipe(
      map((response) => response.data),
      catchError((error) => this.handleError(error))
    );
  }

  createChat(): Observable<CreateChatResponse> {
    return this.http
      .post<CreateChatResponse>(`${this.apiBaseUrl}/chats`, {})
      .pipe(catchError((error) => this.handleError(error)));
  }

  getMessages(sessionId: string): Observable<Message[]> {
    return this.http
      .get<PaginatedResponse<Message>>(`${this.apiBaseUrl}/chats/${sessionId}/messages`)
      .pipe(
        map((response) => response.data),
        catchError((error) => this.handleError(error))
      );
  }

  sendMessage(sessionId: string, content: string): Observable<SendMessageResponse> {
    return this.http
      .post<SendMessageResponse>(`${this.apiBaseUrl}/chats/${sessionId}/messages`, { content })
      .pipe(catchError((error) => this.handleError(error)));
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let message = 'An unexpected error occurred';

    if (error.status === 0) {
      message = 'Unable to connect to the server. Please check your connection.';
    } else if (error.status === 401) {
      message = 'Your session has expired. Please log in again.';
    } else if (error.status === 403) {
      message = 'You do not have permission to perform this action.';
    } else if (error.status === 404) {
      message = 'The requested resource was not found.';
    } else if (error.status >= 500) {
      message = 'A server error occurred. Please try again later.';
    } else if (error.error?.message) {
      message = error.error.message;
    }

    const chatError: ChatError = {
      message,
      status: error.status,
    };

    return throwError(() => chatError);
  }
}

