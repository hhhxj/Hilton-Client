import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideClientHydration } from '@angular/platform-browser';
import { ApolloClientOptions, InMemoryCache, createHttpLink } from '@apollo/client';
import { provideApollo } from 'apollo-angular';
import { provideHttpClient } from '@angular/common/http';

const httpLink = createHttpLink({
  uri: '/graphql',
  fetchOptions: {
    method: 'POST'
  }
});

const apolloClientOptions: ApolloClientOptions<any> = {
  link: httpLink,
  cache: new InMemoryCache()
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideClientHydration(),
    provideHttpClient(),
    provideApollo(() => apolloClientOptions)
  ]
};
