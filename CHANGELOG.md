# [0.6.0](https://github.com/MarcScheib/eam-js/compare/0.5.0...0.6.0) (2022-01-03)


### Features

* **api/users:** add user profile endpoint ([e740ecc](https://github.com/MarcScheib/eam-js/commit/e740ecc070f8e8d295094be8d78fad7e69d42406))
* **api:** use entity auto-loading for orm module ([360274c](https://github.com/MarcScheib/eam-js/commit/360274cd880f5312610c46f9195a9687daf6d453))
* **auth:** add auth configuration ([c6eb80e](https://github.com/MarcScheib/eam-js/commit/c6eb80e8b890effd7f675040f90b81830a570428))
* **auth:** add auto-sign-out on 401 http error ([3150af2](https://github.com/MarcScheib/eam-js/commit/3150af2649b1f26a41716bd2a76e15fea1539b8b))
* **auth:** add jwt token to api requests ([3580f2f](https://github.com/MarcScheib/eam-js/commit/3580f2f5def26b3a991cdfe58657bf595d356758))
* **common:** add http lib ([b02e54f](https://github.com/MarcScheib/eam-js/commit/b02e54f8bd30e3b38e92736445dff36b7c7d247b))
* **common:** add logging lib ([d83190e](https://github.com/MarcScheib/eam-js/commit/d83190ef856a7cf1c566ecff5790f9018fe8e84e))
* **common:** improve typing of http client ([8dc9ce3](https://github.com/MarcScheib/eam-js/commit/8dc9ce3f097f36b76c384a747ff6385c90ea549c))
* **components:** add data grid component ([3366c62](https://github.com/MarcScheib/eam-js/commit/3366c62cbfb07a858f64b2238e87b632d9397965))
* **issues:** add basic issues api and views ([ac6ec21](https://github.com/MarcScheib/eam-js/commit/ac6ec2169d1fcae070a367492bb1be4efe48f71f))
* **tickets:** add tickets libs ([eca2e7e](https://github.com/MarcScheib/eam-js/commit/eca2e7e2203705f4844d844f616b91a26c17de27))
* **users:** add data-access lib ([f2fc79c](https://github.com/MarcScheib/eam-js/commit/f2fc79cfdece392d8ef235434bfdca081f4f011a))


### Performance Improvements

* **core:** load ngrx devtools in dev mode only ([b9da9b2](https://github.com/MarcScheib/eam-js/commit/b9da9b220837fa2de62806a5a6d418835490e99e))



# [0.5.0](https://github.com/MarcScheib/eam-js/compare/0.4.0...0.5.0) (2021-12-23)


### Bug Fixes

* **api:** fix user impl imports ([ddd4c01](https://github.com/MarcScheib/eam-js/commit/ddd4c014687b98e83000dab3eae8b90d842e2e92))
* **components:** fix using breadcrumbs without label ([d5bf09b](https://github.com/MarcScheib/eam-js/commit/d5bf09bd292287d591df7e8514406f36eb297c03))
* **core:** add theming support again ([cda811f](https://github.com/MarcScheib/eam-js/commit/cda811f8a29acb253207cbcfd6f56ae3e3a262c2))


### Features

* **api:** add creator relation to projects ([a91134d](https://github.com/MarcScheib/eam-js/commit/a91134d86d3f0a2cf54d1cb2bea46128eeac6e4d))
* **api:** add GET users endpoints ([68d8a11](https://github.com/MarcScheib/eam-js/commit/68d8a119cd29b279b45f5ebecd584879b0184792))
* **components:** add debounce click directive ([7069031](https://github.com/MarcScheib/eam-js/commit/70690315aa9e2de9866f76c77b150064fa487b8e))
* **components:** add theming to label ([459b267](https://github.com/MarcScheib/eam-js/commit/459b2677bc45d08f8036fa2ae83afdca166df40c))
* **core:** auto load persisted theme ([9234801](https://github.com/MarcScheib/eam-js/commit/923480189d5a020d2ec23c727e74810989411090))
* **core:** ensure module is loaded once only ([4d759b4](https://github.com/MarcScheib/eam-js/commit/4d759b4962da65d9fc080098b6de6d9f5f980865))
* **core:** persist nav state to local storage ([474a1f5](https://github.com/MarcScheib/eam-js/commit/474a1f5d772792b8ffb1bea1308eb4f045b64aa7))
* **eam-js:** add issue navigation entry ([d527fad](https://github.com/MarcScheib/eam-js/commit/d527fad6efa921ff0050909b285b5fe2b2c020fa))
* **projects:** add combo box for project type ([a14bc17](https://github.com/MarcScheib/eam-js/commit/a14bc17c820313c7e3b0380a6eb6b48ffc13524d))
* **projects:** add project type ([d2afba0](https://github.com/MarcScheib/eam-js/commit/d2afba0c57138a8ef6459e763088be9fd4e024f4))
* **projects:** add status component ([6302429](https://github.com/MarcScheib/eam-js/commit/63024297b8709efde37b737554c877a43ecf260f))
* **projects:** confirm project deletion in overview ([ee3db2f](https://github.com/MarcScheib/eam-js/commit/ee3db2f32785d6024477393e33f87f240b6c67d0))
* **projects:** debounce project refresh ([0cfddad](https://github.com/MarcScheib/eam-js/commit/0cfddad548b111eb3d3398383feabcd57a85a1b0))
* **projects:** extract project view into ui components ([c732db6](https://github.com/MarcScheib/eam-js/commit/c732db6c320a1a8693908a85ec1768c8bb05c500))
* **users:** add api lib ([424f965](https://github.com/MarcScheib/eam-js/commit/424f965eae2e90f2c0d1a88f89deb64cc207bbfc))



<a name="0.4.0"></a>

# [0.4.0](https://github.com/MarcScheib/eam-js/compare/0.3.0...0.4.0) (2020-02-19)

### Bug Fixes

- **api:** fix jwt strategy imports ([ed05ea2](https://github.com/MarcScheib/eam-js/commit/ed05ea2))
- **eam-js:** fix navigation mapping ([deec152](https://github.com/MarcScheib/eam-js/commit/deec152))

### Features

- add dark theme and improve app theming ([0b27c49](https://github.com/MarcScheib/eam-js/commit/0b27c49))
- **auth:** add api lib ([10ae6f5](https://github.com/MarcScheib/eam-js/commit/10ae6f5))
- **auth:** add basic auth state ([347fd2e](https://github.com/MarcScheib/eam-js/commit/347fd2e))
- **auth:** add data-access lib ([baa58bf](https://github.com/MarcScheib/eam-js/commit/baa58bf))
- **auth:** add interface for sign in page data ([5189d0d](https://github.com/MarcScheib/eam-js/commit/5189d0d))
- **auth:** add sign in form ui ([b51b809](https://github.com/MarcScheib/eam-js/commit/b51b809))
- **auth:** add sign out functionality ([e399fab](https://github.com/MarcScheib/eam-js/commit/e399fab))
- **auth:** add token only for stored tokens ([37f558a](https://github.com/MarcScheib/eam-js/commit/37f558a))
- **auth:** add ui lib ([7c50cbb](https://github.com/MarcScheib/eam-js/commit/7c50cbb))
- **auth:** connect sign in form to state & service ([8ee850e](https://github.com/MarcScheib/eam-js/commit/8ee850e))
- **auth:** replace sign in dialog by page ([ae8b79e](https://github.com/MarcScheib/eam-js/commit/ae8b79e))
- **auth:** use rest client in service ([979d61b](https://github.com/MarcScheib/eam-js/commit/979d61b))
- **components:** add confirmation dialog ([5efbb32](https://github.com/MarcScheib/eam-js/commit/5efbb32))
- **components:** add service for confirmations ([6a97757](https://github.com/MarcScheib/eam-js/commit/6a97757))
- **components:** add space to heading actions ([73c86ff](https://github.com/MarcScheib/eam-js/commit/73c86ff))
- **core:** add http utilities ([c6af21a](https://github.com/MarcScheib/eam-js/commit/c6af21a))
- **core:** add theme switching ([b0fc6e6](https://github.com/MarcScheib/eam-js/commit/b0fc6e6))
- **core:** add theme switching ([8dd3c21](https://github.com/MarcScheib/eam-js/commit/8dd3c21))
- **core:** expose local storage svc ([d9d22b0](https://github.com/MarcScheib/eam-js/commit/d9d22b0))
- **eam-js:** add button container form style ([56593ea](https://github.com/MarcScheib/eam-js/commit/56593ea))
- **eam-js:** add confirmation to sign out ([bc56e8d](https://github.com/MarcScheib/eam-js/commit/bc56e8d))
- **eam-js:** add http config ([588c039](https://github.com/MarcScheib/eam-js/commit/588c039))
- **eam-js:** connect auth module to app ([ce53911](https://github.com/MarcScheib/eam-js/commit/ce53911))
- **eam-js:** handle user state in menu ([69b30c8](https://github.com/MarcScheib/eam-js/commit/69b30c8))
- **projects:** add delete to view project ([8b746c1](https://github.com/MarcScheib/eam-js/commit/8b746c1))
- **projects:** redirect to created project ([67ec36d](https://github.com/MarcScheib/eam-js/commit/67ec36d))

<a name="0.3.0"></a>

# [0.3.0](https://github.com/MarcScheib/eam-js/compare/0.2.0...0.3.0) (2020-02-04)

### Bug Fixes

- **core:** set night hour correctly in reducer ([b9d0d42](https://github.com/MarcScheib/eam-js/commit/b9d0d42))
- **eam-js:** set encapsulation to none for correct route styles ([3959c2d](https://github.com/MarcScheib/eam-js/commit/3959c2d))

### Features

- **api:** add compression and security middlewares ([2ff8bfa](https://github.com/MarcScheib/eam-js/commit/2ff8bfa))
- **api:** remove employees module ([a456611](https://github.com/MarcScheib/eam-js/commit/a456611))
- **auth:** add auth lib with sign in ([d721867](https://github.com/MarcScheib/eam-js/commit/d721867))
- **components:** add text editor based on quill ([984b2bc](https://github.com/MarcScheib/eam-js/commit/984b2bc))
- **core:** add app state ([5f4b107](https://github.com/MarcScheib/eam-js/commit/5f4b107))
- **core:** add route interface with labels ([7d7cc7b](https://github.com/MarcScheib/eam-js/commit/7d7cc7b))
- **core:** add settings facade ([4414b0e](https://github.com/MarcScheib/eam-js/commit/4414b0e))
- **core:** add state saving/loading to local storage ([f6f3fe2](https://github.com/MarcScheib/eam-js/commit/f6f3fe2))
- **core:** add states ([39a2fbf](https://github.com/MarcScheib/eam-js/commit/39a2fbf))
- **core:** add title service ([292a199](https://github.com/MarcScheib/eam-js/commit/292a199))
- **dashboard:** add dashboard feature ([9266989](https://github.com/MarcScheib/eam-js/commit/9266989))
- **eam-js:** add state hydration to navigation ([411f209](https://github.com/MarcScheib/eam-js/commit/411f209))
- **eam-js:** include settings feature ([23c58c1](https://github.com/MarcScheib/eam-js/commit/23c58c1))
- **projects:** add dates and description to project view ([679ec26](https://github.com/MarcScheib/eam-js/commit/679ec26))
- **projects:** add view project component ([f06ecb4](https://github.com/MarcScheib/eam-js/commit/f06ecb4))
- **projects:** connect view project to service ([a178ed9](https://github.com/MarcScheib/eam-js/commit/a178ed9))
- **projects:** use text editor for description ([436509c](https://github.com/MarcScheib/eam-js/commit/436509c))
- **settings:** add settings lib and view ([e70353d](https://github.com/MarcScheib/eam-js/commit/e70353d))
- **users:** add feature with profile view ([084a6ac](https://github.com/MarcScheib/eam-js/commit/084a6ac))
- **users:** add logged in user menu ([c30aa14](https://github.com/MarcScheib/eam-js/commit/c30aa14))

<a name="0.2.0"></a>

# [0.2.0](https://github.com/MarcScheib/eam-js/compare/0.1.0...0.2.0) (2020-01-03)

### Features

- **api:** add endpoints ([051250a](https://github.com/MarcScheib/eam-js/commit/051250a))
- **api:** add swager and projects endpoints ([63a2a46](https://github.com/MarcScheib/eam-js/commit/63a2a46))
- **api:** add timestamps to projects ([b48d027](https://github.com/MarcScheib/eam-js/commit/b48d027))
- **components:** add breadcrumbs ([a20f6f2](https://github.com/MarcScheib/eam-js/commit/a20f6f2))
- **components:** add components lib ([6909e5d](https://github.com/MarcScheib/eam-js/commit/6909e5d))
- **components:** add error component ([5256a95](https://github.com/MarcScheib/eam-js/commit/5256a95))
- **components:** add label component ([3c84498](https://github.com/MarcScheib/eam-js/commit/3c84498))
- **components:** add loading indicator ([16cf7a4](https://github.com/MarcScheib/eam-js/commit/16cf7a4))
- **components:** add theming to navigation ([ecc4597](https://github.com/MarcScheib/eam-js/commit/ecc4597))
- **eam-js:** add dashboard link to nav ([1cecf55](https://github.com/MarcScheib/eam-js/commit/1cecf55))
- **eam-js:** add error handler and page ([074e0e8](https://github.com/MarcScheib/eam-js/commit/074e0e8))
- **project:** add data access lib ([20cad2d](https://github.com/MarcScheib/eam-js/commit/20cad2d))
- **projects:** add api lib ([69848eb](https://github.com/MarcScheib/eam-js/commit/69848eb))
- **projects:** add create project form ([d0f4276](https://github.com/MarcScheib/eam-js/commit/d0f4276))
- **projects:** add create projects component ([d074bef](https://github.com/MarcScheib/eam-js/commit/d074bef))
- **projects:** add projects heading ([ecb7aae](https://github.com/MarcScheib/eam-js/commit/ecb7aae))
- **projects:** add projects input to list ([ef0f50a](https://github.com/MarcScheib/eam-js/commit/ef0f50a))
- **projects:** add search bar ([26dfc00](https://github.com/MarcScheib/eam-js/commit/26dfc00))
- **projects:** add success/error handling to create project ([ef626e5](https://github.com/MarcScheib/eam-js/commit/ef626e5))
- **projects:** add ui lib ([1541378](https://github.com/MarcScheib/eam-js/commit/1541378))
- **projects:** rename feature to overview shell ([4e1ad6e](https://github.com/MarcScheib/eam-js/commit/4e1ad6e))
- **projects:** show breadcrumbs ([22869ad](https://github.com/MarcScheib/eam-js/commit/22869ad))
- **projects:** show loading indicator for project list ([919c0fd](https://github.com/MarcScheib/eam-js/commit/919c0fd))
- **utilities:** add utilities lib ([0d3d1e4](https://github.com/MarcScheib/eam-js/commit/0d3d1e4))

<a name="0.1.0"></a>

# [0.1.0](https://github.com/MarcScheib/eam-js/compare/818170e...0.1.0) (2019-10-10)

### Features

- **api:** add database access ([818170e](https://github.com/MarcScheib/eam-js/commit/818170e))
- **common:** add navigation path token ([dd4a06e](https://github.com/MarcScheib/eam-js/commit/dd4a06e))
- **eam:** add navigation ([e26d870](https://github.com/MarcScheib/eam-js/commit/e26d870))
- **eam:** add navigation state ([6ac2d6e](https://github.com/MarcScheib/eam-js/commit/6ac2d6e))
- **eam:** add routing ([44e2b55](https://github.com/MarcScheib/eam-js/commit/44e2b55))
- **eam:** add theme and layout ([6ded863](https://github.com/MarcScheib/eam-js/commit/6ded863))
- **projects:** add feature shell ([6f1a04d](https://github.com/MarcScheib/eam-js/commit/6f1a04d))
