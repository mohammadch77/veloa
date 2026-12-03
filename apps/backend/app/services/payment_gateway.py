from abc import ABC, abstractmethod
from dataclasses import dataclass
import secrets

import httpx

from app.core.config import get_settings


@dataclass(frozen=True)
class GatewayInitResult:
    authority: str
    payment_url: str
    gateway_name: str


@dataclass(frozen=True)
class GatewayVerifyResult:
    verified: bool
    ref_id: str | None
    message: str


class PaymentGatewayAdapter(ABC):
    @abstractmethod
    async def initiate(
        self,
        *,
        amount: int,
        currency: str,
        description: str,
        callback_url: str,
    ) -> GatewayInitResult:
        ...

    @abstractmethod
    async def verify(self, *, authority: str, amount: int) -> GatewayVerifyResult:
        ...


class ZarinpalGatewayAdapter(PaymentGatewayAdapter):
    """Official Zarinpal v4 REST adapter (supports both sandbox and production)."""

    def __init__(self, merchant_id: str, sandbox: bool = True) -> None:
        self.merchant_id = merchant_id
        self.sandbox = sandbox
        base = "https://sandbox.zarinpal.com" if sandbox else "https://api.zarinpal.com"
        self.request_url = f"{base}/pg/v4/payment/request.json"
        self.verify_url = f"{base}/pg/v4/payment/verify.json"
        self.startpay_base = (
            "https://sandbox.zarinpal.com/pg/StartPay"
            if sandbox
            else "https://www.zarinpal.com/pg/StartPay"
        )

    async def initiate(
        self,
        *,
        amount: int,
        currency: str,
        description: str,
        callback_url: str,
    ) -> GatewayInitResult:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(
                self.request_url,
                json={
                    "merchant_id": self.merchant_id,
                    "amount": amount,
                    "currency": "IRR",
                    "description": description,
                    "callback_url": callback_url,
                },
            )
            data = resp.json().get("data", {})
            authority = data.get("authority")
            if not authority:
                raise RuntimeError(f"Zarinpal initiation failed: {resp.text[:200]}")
            return GatewayInitResult(
                authority=authority,
                payment_url=f"{self.startpay_base}/{authority}",
                gateway_name="zarinpal",
            )

    async def verify(self, *, authority: str, amount: int) -> GatewayVerifyResult:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(
                self.verify_url,
                json={
                    "merchant_id": self.merchant_id,
                    "amount": amount,
                    "authority": authority,
                },
            )
            data = resp.json().get("data", {})
            code = data.get("code")
            if code in (100, 101):
                return GatewayVerifyResult(
                    verified=True,
                    ref_id=str(data.get("ref_id", "")),
                    message="Zarinpal payment verified",
                )
            return GatewayVerifyResult(verified=False, ref_id=None, message=f"Zarinpal code: {code}")


class LocalSandboxGatewayAdapter(PaymentGatewayAdapter):
    """Deterministic local/test gateway for rapid MVP testing without external payment credentials."""

    async def initiate(
        self,
        *,
        amount: int,
        currency: str,
        description: str,
        callback_url: str,
    ) -> GatewayInitResult:
        authority = f"SBX_{secrets.token_hex(12).upper()}"
        sep = "&" if "?" in callback_url else "?"
        return GatewayInitResult(
            authority=authority,
            payment_url=f"{callback_url}{sep}Authority={authority}&Status=OK",
            gateway_name="sandbox",
        )

    async def verify(self, *, authority: str, amount: int) -> GatewayVerifyResult:
        if authority.startswith("SBX_"):
            return GatewayVerifyResult(
                verified=True,
                ref_id=f"REF_{authority[-8:]}",
                message="Sandbox payment verified",
            )
        return GatewayVerifyResult(verified=False, ref_id=None, message="Invalid sandbox authority")


def resolve_payment_gateway(preferred: str = "zarinpal") -> PaymentGatewayAdapter:
    settings = get_settings()
    if preferred == "zarinpal" and settings.ZARINPAL_MERCHANT_ID:
        return ZarinpalGatewayAdapter(
            merchant_id=settings.ZARINPAL_MERCHANT_ID,
            sandbox=settings.ZARINPAL_SANDBOX,
        )
    return LocalSandboxGatewayAdapter()
