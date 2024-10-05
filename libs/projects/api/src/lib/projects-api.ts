class ApiUrlBuilder {
  static readonly business = 'business';
  static readonly query = 'query';
  static readonly command = 'command';

  private url = '';

  constructor(private readonly context: string) {}

  query() {
    this.url = `${ApiUrlBuilder.business}/${ApiUrlBuilder.query}/${this.context}`;
    return this;
  }

  command() {
    this.url = `${ApiUrlBuilder.business}/${ApiUrlBuilder.command}/${this.context}`;
    return this;
  }

  build(path: string = '') {
    return path ? `${this.url}/${path}` : this.url;
  }
}

export class ProjectsApi {
  static readonly context = 'projects';
  static readonly builder = new ApiUrlBuilder(ProjectsApi.context);

  static command() {
    return {
      base: () => ProjectsApi.builder.command().build(),
      project: (slug: string) => ProjectsApi.builder.command().build(slug),
    };
  }

  static query() {
    return {
      base: () => ProjectsApi.builder.query().build(),
      project: (slug: string) => ProjectsApi.builder.query().build(slug),
    };
  }
}
