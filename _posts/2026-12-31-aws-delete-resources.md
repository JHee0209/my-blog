---
layout: post
title: "안 쓰는데 요금이 나온다? AWS 리소스 순서대로 지우기"
date: 2026-12-31 14:30:00 +0900
categories: [개념]
area: spring
tags: [AWS, EC2, RDS]
snippet: |
  1. CloudFront 비활성화
  2. 로드 밸런서 -> 대상 그룹
  3. EC2 종료, RDS 삭제
  4. S3, ECR, 시크릿, 액세스 키
  5. 보안 그룹: rds -> backend -> alb
  6. CloudFront 삭제
look: new
---

[AWS에 게시판을 올렸다]({{ site.baseurl }}{% post_url 2026-12-31-aws-docker-deploy %}). 수업이 끝나고 브라우저 창을 닫았다. 아무도 들어오지 않는데 **요금은 계속 나온다.** 왜 그럴까?

<dl class="gist">
<div><dt>왜 지우나</dt><dd>AWS는 들어온 사람 수보다 <b>켜 둔 시간</b>에 돈을 매기는 것이 많다. 창을 닫아도 서버는 켜져 있다.</dd></div>
<div><dt>어떻게 지우나</dt><dd>만든 순서의 거의 반대로 지운다. 다른 것이 쓰고 있는 것은 지워지지 않는다.</dd></div>
<div><dt>뭐가 다른가</dt><dd><b>중지</b>는 잠깐 끄는 것이라 요금이 남는다. <b>종료·삭제</b>를 해야 멈춘다.</dd></div>
</dl>

수업에서는 지우는 부분을 하지 못했다. 그래서 이 글은 교안과 AWS 공식 문서를 보고, 나중에 혼자 지울 때 따라 할 수 있게 정리했다.

## 중지하면 요금도 멈출까?

여기서 많이들 헷갈린다. 헬스장에 안 나가도 회원권을 끊지 않으면 돈이 나간다. AWS도 비슷하다. 다만 AWS에서는 "중지"를 눌러도 **일부만** 멈춘다.

| 이렇게 하면 | 실제로는 |
|---|---|
| EC2를 **중지** | 컴퓨터 값은 멈추지만, 붙어 있는 디스크(EBS) 값은 나온다 |
| RDS를 **중지** | 저장 공간 값은 나온다. 7일이 지나면 **저절로 다시 켜진다** |
| 로드 밸런서를 중지 | 중지 버튼이 없다. 지워야 멈춘다 |
| CloudFront 주소를 안 쓴다 | 뒤에 있는 ALB, EC2, RDS는 그대로 켜져 있다 |

교안에 따르면 수업 구성을 그대로 켜 두면 **네 팀을 합쳐 하루 약 10달러**가 나온다.

<div class="choose"><b>중지할까, 지울까</b><ul>
<li><span>내일 다시 쓴다</span><b>EC2와 RDS를 중지. 일부 요금은 나온다</b></li>
<li><span>이제 안 쓴다</span><b>지운다</b></li>
</ul></div>

## 왜 아무거나 먼저 지울 수 없을까?

보안 그룹부터 지우려고 하면 지워지지 않는다. EC2가 아직 그 문을 쓰고 있기 때문이다. 사람이 앉아 있는 의자는 치울 수 없는 것과 같다. **쓰는 쪽을 먼저, 쓰이는 쪽을 나중에** 지운다.

<figure class="fig">
<div class="flow"><span class="node">ALB</span><i class="ar">요청을 보냄 →</i><span class="node">대상 그룹</span></div>
<div class="flow"><span class="node">EC2와 RDS</span><i class="ar">문으로 씀 →</i><span class="node">보안 그룹</span></div>
<div class="flow"><span class="node">CloudFront</span><i class="ar">끄는 데 몇 분 →</i><span class="node">CloudFront 삭제</span></div>
<figcaption>왼쪽을 먼저 지우거나 꺼야 오른쪽을 지울 수 있다.</figcaption>
</figure>

전체 순서는 이렇다. CloudFront는 끄는 데 시간이 걸려 **맨 먼저 끄고, 맨 나중에 지운다.**

<ol class="steps">
<li><b>CloudFront를 비활성화한다</b><span>켜져 있으면 지울 수 없다. 기다리지 말고 다음으로 넘어간다.</span></li>
<li><b>로드 밸런서, 그다음 대상 그룹</b><span>로드 밸런서가 쓰는 대상 그룹은 지워지지 않는다.</span></li>
<li><b>EC2 종료, RDS 삭제</b><span>돈이 많이 나가는 것이다. 보안 그룹보다 먼저 지운다.</span></li>
<li><b>S3, ECR, 시크릿, 액세스 키</b><span>서로 얽혀 있지 않아 순서가 바뀌어도 된다.</span></li>
<li><b>보안 그룹</b><span>EC2와 RDS가 완전히 사라진 뒤에 지운다.</span></li>
<li><b>CloudFront를 삭제한다</b><span>이쯤이면 비활성화가 끝나 있다.</span></li>
</ol>

### 지우기 전에 딱 두 가지

- **이름을 소리 내어 읽는다.** 여러 팀이 한 계정을 쓰면 다른 팀 것도 지울 수 있다. 우리 팀 이름이 붙은 것만 지운다. 되돌릴 수 없다.
- **남길 것을 챙긴다.** 게시판에 쓴 글과 사진은 함께 사라진다. 코드는 GitHub에 그대로 있다.

## 하나씩 어떻게 지울까?

메뉴를 찾아 헤매지 말고 위쪽 검색창에 서비스 이름을 친다. 오른쪽 위 리전이 **서울**인지도 먼저 본다.

### 1. CloudFront 끄기

`CloudFront` → 배포 → 우리 것 체크 → **비활성화**. "마지막 수정" 칸이 **날짜로 바뀌면** 끝난 것이다. 몇 분 걸리니 다음으로 넘어간다.

### 2. 로드 밸런서와 대상 그룹

- `EC2` → 왼쪽 아래 **로드 밸런서** → 체크 → 작업 → 로드 밸런서 삭제 → `확인` 입력
- 바로 아래 **대상 그룹** → `backend`와 `frontend` 체크 → 작업 → 삭제

대상 그룹의 삭제 버튼이 회색이면 로드 밸런서가 아직 남아 있는 것이다.

### 3. EC2와 RDS

EC2는 **인스턴스** → 두 대 체크 → 인스턴스 상태 → **인스턴스 종료(삭제)**를 누른다. 맨 위의 "인스턴스 중지"가 아니다.

지운 서버가 목록에 "종료됨"으로 남아 있어도 괜찮다. 기록만 잠깐 보이는 것이고, 얼마 뒤 저절로 사라진다.

RDS는 **데이터베이스** → 우리 DB 선택 → 작업 → 삭제를 누른다. 확인 창에서 체크를 잘 봐야 한다.

| 확인 창의 항목 | 어떻게 | 그대로 두면 |
|---|---|---|
| 최종 스냅샷 생성 | 체크를 **푼다** | DB를 지워도 복사본이 남는다 |
| 자동 백업 보존 | 체크를 **푼다** | 백업이 남아 요금이 나올 수 있다 |
| 되살릴 수 없다는 동의 | 체크한다 | 삭제 버튼을 누를 수 없다 |
| 입력 칸 | `delete me` | 삭제 버튼을 누를 수 없다 |

스냅샷은 어느 순간의 DB를 통째로 찍어 둔 사진이다. 연습용 데이터라 남기지 않는다. **진짜 서비스라면 반대로 꼭 남긴다.**

### 4. S3, ECR, 시크릿

S3 버킷은 안에 파일이 하나라도 있으면 지울 수 없다. 그래서 **비우기와 삭제를 따로** 한다.

| 무엇 | 순서 | 입력할 말 |
|---|---|---|
| S3 | 버킷 선택 → 비우기 → 다시 선택 → 삭제 | `영구적으로 삭제`, 그다음 버킷 이름 |
| ECR | 저장소 선택 → 삭제. 하나씩 두 번 | `delete` |
| Secrets Manager | 시크릿 클릭 → 작업 → 보안 암호 삭제 | 대기 기간 `7` |

시크릿은 바로 지워지지 않는다. 실수로 지웠을 때를 위해 **최소 7일**을 기다린다. 기다리는 동안에는 요금이 나오지 않는다. 다만 같은 이름으로 새로 만들 수 없으니, 다시 필요하면 **삭제 취소**로 되살린다.

### 5. 액세스 키

키를 그냥 둬도 요금은 안 나온다. 그런데 새어 나가면 다른 사람이 **우리 AWS에 들어와** 서버를 바꾸거나 마음대로 켤 수 있다. 그 요금은 우리가 낸다. 안 쓰는 집 열쇠를 돌려받는 것과 같다.

- AWS: `IAM` → 사용자 → 배포용 계정 → 보안 자격 증명 → 액세스 키의 작업 → **비활성화** → **삭제**
- GitHub: 두 저장소 모두 Settings → Environments → `production` → 시크릿 2개 삭제

화면 오른쪽 위의 큰 **삭제** 버튼은 누르지 않는다. 키가 아니라 계정을 통째로 지운다. 키를 지운 뒤 `main`에 합치면 배포가 실패하는데, 정상이다.

### 6. 보안 그룹

만들 때 `rds`는 `backend`를, `backend`는 `alb`를 소스로 적었다. 다른 규칙에 이름이 적혀 있는 보안 그룹은 지울 수 없다. 그래서 **아무도 이름을 적지 않은 것부터** 지운다.

<figure class="fig">
<div class="flow"><span class="node key">rds <small>먼저</small></span><i class="ar">→</i><span class="node">backend, frontend <small>그다음</small></span><i class="ar">→</i><span class="node">alb <small>마지막</small></span></div>
<figcaption>만든 순서는 alb가 처음이었다. 지울 때는 거꾸로 간다.</figcaption>
</figure>

`default`는 AWS가 처음부터 만들어 둔 것이라 그대로 둔다.

### 7. CloudFront 지우기

1번에서 끈 배포로 돌아간다. "마지막 수정"이 날짜로 바뀌었으면 체크하고 **삭제**를 누른다. 버튼이 회색이면 아직 꺼지는 중이다.

## 다 지웠는지 어떻게 알까?

하나만 남아도 요금이 나온다. `EC2` → **대시보드**에서 숫자가 0인지 본다. 다른 팀과 계정을 함께 쓰면 숫자를 눌러 우리 이름이 없는지 본다.

| 볼 곳 | 이래야 한다 |
|---|---|
| EC2 대시보드 | 실행 중인 인스턴스, 로드 밸런서, 볼륨, 스냅샷, 탄력적 IP가 0 |
| RDS | 데이터베이스, 스냅샷, 자동 백업에 우리 것이 없다 |
| S3, ECR | 버킷과 저장소가 없다 |
| Secrets Manager | 시크릿이 목록에 안 보인다 |
| CloudFront | 배포가 없다 |
| IAM, GitHub | 액세스 키와 시크릿이 없다 |

볼륨은 EC2에 붙어 있던 디스크이고, 탄력적 IP는 빌려 둔 고정 주소다. 서버를 지워도 따로 남을 수 있어 함께 본다.

### 안 지워질 때

| 증상 | 볼 곳 |
|---|---|
| 지울 것이 안 보인다 | 리전이 서울인가 |
| 삭제 버튼이 회색이다 | 체크했나, 확인 글자를 똑같이 쳤나 |
| 버킷이 안 지워진다 | 먼저 비웠나 |
| 보안 그룹이 안 지워진다 | EC2와 RDS가 사라졌나, `rds`부터 지웠나 |
| 지웠는데 그대로 보인다 | 목록의 새로 고침을 눌렀나 |

<section class="recap">
<h2>한 번에 정리하면</h2>
<p>창을 닫는 것은 끄는 것이 아니다. <b>쓰는 쪽부터 지우고, 끝에 0인지 확인</b>한다.</p>
<ol>
<li><span>중지했는데 요금이 나온다</span><b>종료나 삭제를 한다</b></li>
<li><span>지워지지 않는다</span><b>그것을 쓰고 있는 것을 먼저 지운다</b></li>
<li><span>DB를 지웠는데 백업이 남는다</span><b>최종 스냅샷과 자동 백업 체크를 푼다</b></li>
<li><span>빠뜨린 것이 있을까 걱정된다</span><b>EC2 대시보드와 RDS를 한 번 더 본다</b></li>
</ol>
</section>

<div class="quiz">
<b>스스로 확인해 보기</b>
<details><summary><span>한 달 뒤에 다시 쓰려고 RDS를 중지했다. 요금이 안 나올까?</span></summary><p>나온다. 저장 공간 값은 계속 나오고, 7일이 지나면 저절로 다시 켜져 DB 값까지 나온다.</p></details>
<details><summary><span>보안 그룹 <code>alb</code>를 가장 먼저 지우면?</span></summary><p>지워지지 않는다. ALB가 쓰고 있고, <code>backend</code>와 <code>frontend</code>의 규칙에도 이름이 적혀 있다.</p></details>
<details><summary><span>액세스 키는 요금이 안 나오는데 왜 지울까?</span></summary><p>새어 나가면 다른 사람이 그 키로 우리 AWS를 쓸 수 있다. 쓰지 않는 키는 없는 것이 가장 안전하다.</p></details>
</div>

만들고, 열고, 지우는 것까지 한 바퀴를 돌았다. 지울 줄 알면 다음에는 마음 놓고 만들어 볼 수 있다.

<section class="after">
<h2>더 학습하면 좋은 개념</h2>
<ul>
<li><b>AWS Budgets</b>: 정한 금액을 넘으면 메일로 알려 준다. 지우는 것을 잊어도 일찍 알 수 있다.</li>
<li><b>태그(tag)</b>: 리소스에 이름표를 붙인다. 어느 프로젝트의 것인지 알아야 안심하고 지운다.</li>
<li><b>Terraform</b>: 만들 것을 코드로 적는다. 명령 하나로 만들고, 한꺼번에 지울 수도 있다.</li>
<li><b>RDS 스냅샷 복원</b>: 찍어 둔 백업으로 DB를 되살린다. 진짜 서비스에서는 지우는 것보다 먼저 알아야 한다.</li>
</ul>
<h2>참고 자료</h2>
<ul>
<li><a href="https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-lifecycle.html">AWS 공식 문서: EC2 인스턴스 상태와 요금</a></li>
<li><a href="https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_StopInstance.html">AWS 공식 문서: RDS 중지</a></li>
<li><a href="https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_DeleteInstance.html">AWS 공식 문서: RDS 삭제</a></li>
<li><a href="https://docs.aws.amazon.com/vpc/latest/userguide/deleting-security-groups.html">AWS 공식 문서: 보안 그룹 삭제</a></li>
<li><a href="https://docs.aws.amazon.com/AmazonS3/latest/userguide/delete-bucket.html">AWS 공식 문서: S3 버킷 삭제</a></li>
<li><a href="https://docs.aws.amazon.com/secretsmanager/latest/userguide/manage_delete-secret.html">AWS 공식 문서: 시크릿 삭제</a></li>
<li><a href="https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/HowToDeleteDistribution.html">AWS 공식 문서: CloudFront 배포 삭제</a></li>
</ul>
</section>
