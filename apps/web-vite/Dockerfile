# dev  : sources are bind-mounted, Vite dev server with HMR
# prod : static bundle served by nginx, this is the image pushed to Docker Hub
FROM node:24-alpine AS dev
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
EXPOSE 5173
CMD ["npm", "run", "dev"]

FROM dev AS build
# Vite inlines VITE_* at build time: the browser calls the API at this URL.
ARG VITE_API_URL=http://localhost:4100
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

FROM nginx:alpine AS prod
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
